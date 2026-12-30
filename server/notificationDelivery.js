import { createHash } from "node:crypto";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;
const LIVE_SENDS_ENABLED = "true";
const activeDeliveries = new Set();

function providerStatus(env = process.env) {
  const firebaseCredentialsAvailable = Boolean(
    env.GOOGLE_APPLICATION_CREDENTIALS ||
    (env.GOOGLE_APPLICATION_CREDENTIALS_JSON && env.FCM_PROJECT_ID),
  );
  return {
    liveSendingEnabled: env.NOTIFICATIONS_LIVE_SENDS === LIVE_SENDS_ENABLED,
    channels: {
      email: Boolean(env.RESEND_API_KEY && env.NOTIFICATION_FROM_EMAIL),
      sms: Boolean(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && (env.TWILIO_FROM_NUMBER || env.TWILIO_MESSAGING_SERVICE_SID)),
      "web-push": Boolean(env.FCM_PROJECT_ID && firebaseCredentialsAvailable),
      "in-app": false,
    },
  };
}

function getAudienceRecords(database, audience) {
  const users = database.prepare(`
    SELECT payload FROM admin_records WHERE resource = 'users'
  `).all().map(({ payload }) => JSON.parse(payload));
  const reporters = database.prepare(`
    SELECT payload FROM admin_records WHERE resource = 'reporters'
  `).all().map(({ payload }) => JSON.parse(payload));
  const activeUsers = users.filter((user) => user.status === "Active");
  const approvedReporters = reporters.filter((reporter) => reporter.status === "Approved");
  if (audience === "Reporters") return approvedReporters;
  if (audience === "Editors") return [];
  return [...activeUsers, ...approvedReporters];
}

function getRecipients(records, channel) {
  const consentField = channel === "email" ? "emailConsent" : channel === "sms" ? "smsConsent" : "webPushConsent";
  const addressField = channel === "email" ? "email" : channel === "sms" ? "phone" : "pushToken";
  const seen = new Set();
  return records.flatMap((record) => {
    const address = record[addressField];
    if (record[consentField] !== true || typeof address !== "string" || !address.trim()) return [];
    const normalized = address.trim();
    if (channel === "email" && !EMAIL_PATTERN.test(normalized)) return [];
    if (channel === "sms" && !PHONE_PATTERN.test(normalized)) return [];
    if (channel === "web-push" && normalized.length > 4096) return [];
    const uniqueKey = channel === "web-push" ? normalized : normalized.toLowerCase();
    if (seen.has(uniqueKey)) return [];
    seen.add(uniqueKey);
    return [normalized];
  });
}

async function providerRequest(url, options, provider) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(`${provider} delivery failed (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return payload;
  } finally {
    clearTimeout(timeout);
  }
}

async function sendEmail(notification, recipient, env) {
  return providerRequest("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.NOTIFICATION_FROM_EMAIL,
      to: [recipient],
      subject: notification.title,
      text: notification.message,
    }),
  }, "Resend");
}

async function sendSms(notification, recipient, env) {
  const accountSid = env.TWILIO_ACCOUNT_SID;
  const form = new URLSearchParams({ To: recipient, Body: `${notification.title}\n${notification.message}` });
  if (env.TWILIO_MESSAGING_SERVICE_SID) {
    form.set("MessagingServiceSid", env.TWILIO_MESSAGING_SERVICE_SID);
  } else {
    form.set("From", env.TWILIO_FROM_NUMBER);
  }
  const credentials = Buffer.from(`${accountSid}:${env.TWILIO_AUTH_TOKEN}`).toString("base64");
  return providerRequest(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  }, "Twilio");
}

async function sendWebPush(notification, recipient, env) {
  let app = getApps().find((candidate) => candidate.name === "msr-notification-delivery");
  if (!app) {
    const credential = env.GOOGLE_APPLICATION_CREDENTIALS_JSON
      ? cert(JSON.parse(env.GOOGLE_APPLICATION_CREDENTIALS_JSON))
      : applicationDefault();
    app = initializeApp({
      credential,
      projectId: env.FCM_PROJECT_ID,
    }, "msr-notification-delivery");
  }
  return getMessaging(app).send({
    token: recipient,
    notification: { title: notification.title, body: notification.message },
    data: { notificationId: String(notification.id) },
  });
}

const senders = {
  email: sendEmail,
  sms: sendSms,
  "web-push": sendWebPush,
};

function writeDelivery(database, notificationId, channel, recipient, status, providerId, error) {
  database.prepare(`
    INSERT INTO notification_deliveries
      (notification_id, channel, recipient_hash, status, provider_id, error, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    notificationId,
    channel,
    recipient
      ? createHash("sha256")
        .update(channel === "web-push" ? recipient.trim() : recipient.trim().toLowerCase())
        .digest("hex")
      : "",
    status,
    providerId || null,
    error || null,
    new Date().toISOString(),
  );
}

export function getNotificationDeliveryStatus(env = process.env) {
  const status = providerStatus(env);
  return {
    liveSendingEnabled: status.liveSendingEnabled,
    channels: Object.fromEntries(
      Object.entries(status.channels).map(([channel, configured]) => [
        channel,
        {
          configured,
          enabled: channel !== "in-app" && status.liveSendingEnabled && configured,
        },
      ]),
    ),
  };
}

async function performDelivery(database, notification, admin, env) {
  const providers = providerStatus(env);
  if (!providers.liveSendingEnabled) {
    const error = new Error("Live notification delivery is disabled. Set NOTIFICATIONS_LIVE_SENDS=true after provider and consent setup.");
    error.status = 503;
    throw error;
  }
  if (!notification.channels.some((channel) => ["email", "sms", "web-push"].includes(channel))) {
    const error = new Error("Choose at least one configured external channel before sending.");
    error.status = 400;
    throw error;
  }

  const records = getAudienceRecords(database, notification.audience);
  const outcomes = [];
  for (const channel of notification.channels) {
    if (channel === "in-app") {
      outcomes.push({ channel, sent: 0, failed: 0, skipped: records.length });
      continue;
    }
    if (!providers.channels[channel]) {
      outcomes.push({ channel, sent: 0, failed: 0, skipped: records.length, unavailable: true });
      continue;
    }

    const recipients = getRecipients(records, channel);
    let sent = 0;
    let failed = 0;
    const previousSuccesses = database.prepare(`
      SELECT COUNT(*) AS count FROM notification_deliveries
      WHERE notification_id = ? AND channel = ? AND status = 'sent'
    `).get(notification.id, channel).count;
    for (const recipient of recipients) {
      const recipientHash = createHash("sha256")
        .update(channel === "web-push" ? recipient.trim() : recipient.trim().toLowerCase())
        .digest("hex");
      const alreadyDelivered = database.prepare(`
        SELECT 1 AS delivered FROM notification_deliveries
        WHERE notification_id = ? AND channel = ? AND recipient_hash = ? AND status = 'sent'
        LIMIT 1
      `).get(notification.id, channel, recipientHash);
      if (alreadyDelivered) continue;
      try {
        const result = await senders[channel](notification, recipient, env);
        const providerId = typeof result === "string" ? result : result.id || result.messageId;
        writeDelivery(database, notification.id, channel, recipient, "sent", providerId);
        sent += 1;
      } catch {
        writeDelivery(database, notification.id, channel, recipient, "failed", null, "Provider rejected delivery.");
        failed += 1;
      }
    }
    outcomes.push({
      channel,
      sent: sent + previousSuccesses,
      failed,
      skipped: Math.max(0, records.length - recipients.length),
    });
  }

  const attempted = outcomes.reduce((total, outcome) => total + outcome.sent + outcome.failed, 0);
  if (attempted === 0) {
    const error = new Error("Nothing was sent: no eligible, opted-in recipients with valid delivery addresses were found.");
    error.status = 409;
    throw error;
  }

  const sent = outcomes.reduce((total, outcome) => total + outcome.sent, 0);
  const failed = outcomes.reduce((total, outcome) => total + outcome.failed, 0);
  const unavailable = outcomes.some((outcome) => outcome.unavailable);
  const status = failed === 0 && !unavailable
    ? "Sent"
    : sent === 0 && !unavailable
      ? "Failed"
      : "Partially Sent";
  const now = new Date().toISOString();
  database.prepare(`
    UPDATE admin_records SET payload = json_set(payload, '$.status', ?, '$.time', ?), updated_at = ?
    WHERE resource = 'notifications' AND id = ?
  `).run(status, now, now, notification.id);
  database.prepare(`
    INSERT INTO audit_events (action, actor, module, result, created_at)
    VALUES (?, ?, 'Notifications', ?, ?)
  `).run(`Delivered notification: ${notification.title}`, admin.name, status, now);
  return { status, outcomes };
}

export async function deliverNotification(database, notification, admin, env = process.env) {
  if (activeDeliveries.has(notification.id)) {
    const error = new Error("This notification is already being delivered.");
    error.status = 409;
    throw error;
  }
  activeDeliveries.add(notification.id);
  try {
    return await performDelivery(database, notification, admin, env);
  } finally {
    activeDeliveries.delete(notification.id);
  }
}

export function initializeNotificationDelivery(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS notification_deliveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notification_id INTEGER NOT NULL,
      channel TEXT NOT NULL,
      recipient_hash TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('sent', 'failed')),
      provider_id TEXT,
      error TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS notification_deliveries_notification
      ON notification_deliveries(notification_id, created_at);
  `);
}
