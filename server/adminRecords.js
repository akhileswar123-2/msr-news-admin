import {
  deliverNotification,
  getNotificationDeliveryStatus,
  initializeNotificationDelivery,
} from "./notificationDelivery.js";
import {
  initialKYCRecords,
  initialReporters,
  initialSubmissions,
  initialUsers,
} from "../src/adminData.js";

const recordFields = {
  users: {
    name: (value) => text(value, "Name", 100),
    email: email,
    phone: phone,
    location: (value) => text(value, "Location", 120),
    status: oneOf("Status", ["Active", "Blocked"]),
    emailConsent: booleanValue("Email consent"),
    smsConsent: booleanValue("SMS consent"),
    webPushConsent: booleanValue("Web push consent"),
  },
  reporters: {
    name: (value) => text(value, "Name", 100),
    email: email,
    phone: phone,
    location: (value) => text(value, "Location", 120),
    category: (value) => text(value, "Category", 80),
    status: oneOf("Status", ["Pending", "Approved", "Rejected"]),
    emailConsent: booleanValue("Email consent"),
    smsConsent: booleanValue("SMS consent"),
    webPushConsent: booleanValue("Web push consent"),
  },
  kyc: {
    name: (value) => text(value, "Name", 100),
    email: email,
    phone: phone,
    document: (value) => text(value, "Document type", 80),
    documentNumber: (value) => text(value, "Document number", 80),
    status: oneOf("Status", ["Pending", "Verified", "Rejected"]),
  },
  submissions: {
    title: (value) => text(value, "Title", 300),
    reporter: (value) => text(value, "Reporter", 100),
    category: (value) => text(value, "Category", 80),
    location: (value) => text(value, "Location", 160),
    status: oneOf("Status", ["Submitted", "Under Review", "Requires Correction", "Approved", "Published", "Rejected"]),
    submittedAt: (value) => text(value, "Submitted time", 80),
    assignedEditor: (value) => text(value, "Assigned editor", 100),
    requiresSeniorApproval: booleanValue("Senior approval requirement"),
    seniorApproved: booleanValue("Senior approval status"),
    reason: (value) => text(value, "Reason", 500, true),
    history: stringArray("History"),
  },
  articles: {
    title: (value) => text(value, "Title", 300),
    editor: (value) => text(value, "Editor", 100),
    status: oneOf("Status", ["In Review", "Pending", "Draft", "Published", "Rejected"]),
    summary: (value) => text(value, "Summary", 600, true),
    content: (value) => text(value, "Content", 20000, true),
    category: (value) => text(value, "Category", 80, true),
    location: (value) => text(value, "Location", 160, true),
    district: (value) => text(value, "District", 80, true),
    language: (value) => text(value, "Language", 20, true),
    reporter: (value) => text(value, "Reporter", 100, true),
    featured: booleanValue("Featured"),
    breaking: booleanValue("Breaking news"),
  },
  alerts: {
    headline: (value) => text(value, "Headline", 300),
    location: (value) => text(value, "Location", 120),
    status: oneOf("Status", ["Active", "Scheduled", "Inactive"]),
  },
  categories: {
    name: (value) => text(value, "Name", 80),
    description: (value) => text(value, "Description", 300),
    status: oneOf("Status", ["Active", "Inactive"]),
  },
  locations: {
    name: (value) => text(value, "Name", 100),
    type: oneOf("Location type", ["City", "District", "State"]),
    status: oneOf("Status", ["Active", "Inactive"]),
  },
  notifications: {
    title: (value) => text(value, "Title", 200),
    message: (value) => text(value, "Message", 1000),
    audience: oneOf("Audience", ["All Users", "Reporters", "Editors"]),
    channels: channelArray,
    status: oneOf("Status", ["Draft", "Ready", "Sent", "Partially Sent", "Failed"]),
    time: (value) => text(value, "Time", 100),
  },
};

const requiredFields = {
  users: ["name", "email", "phone", "location", "status"],
  reporters: ["name", "email", "phone", "location", "category", "status"],
  kyc: ["name", "email", "phone", "document", "documentNumber", "status"],
  submissions: ["title", "reporter", "category", "location", "status", "submittedAt", "assignedEditor", "requiresSeniorApproval", "seniorApproved", "history"],
  articles: ["title", "editor", "status"],
  alerts: ["headline", "location", "status"],
  categories: ["name", "description", "status"],
  locations: ["name", "type", "status"],
  notifications: ["title", "message", "audience", "channels", "status", "time"],
};

const seedCollections = {
  users: initialUsers,
  reporters: initialReporters,
  kyc: initialKYCRecords,
  submissions: initialSubmissions,
  articles: [
    { id: 1, title: "City development updates", editor: "Admin Editor", status: "In Review" },
    { id: 2, title: "State schools to receive new science labs", editor: "Admin Editor", status: "Pending" },
  ],
  alerts: [
    { id: 1, headline: "Heavy rainfall warning issued for Hyderabad", location: "Hyderabad", status: "Active" },
    { id: 2, headline: "Metro services extended for festival weekend", location: "Hyderabad", status: "Scheduled" },
  ],
  categories: [
    { id: 1, name: "Local News", description: "News and updates from local communities", status: "Active" },
    { id: 2, name: "Politics", description: "Government, elections, and public policy", status: "Active" },
    { id: 3, name: "Education", description: "Schools, colleges, and education policy", status: "Active" },
    { id: 4, name: "Sports", description: "Local, national, and international sports", status: "Active" },
    { id: 5, name: "Crime", description: "Public safety and police reports", status: "Active" },
    { id: 6, name: "Entertainment", description: "Film, television, culture, and events", status: "Inactive" },
  ],
  locations: [
    { id: 1, name: "Hyderabad", type: "City", status: "Active" },
    { id: 2, name: "Vijayawada", type: "City", status: "Active" },
    { id: 3, name: "Guntur", type: "District", status: "Active" },
    { id: 4, name: "Warangal", type: "District", status: "Active" },
    { id: 5, name: "Telangana", type: "State", status: "Active" },
  ],
  notifications: [
    { id: 1, title: "Heavy rainfall warning in Hyderabad", message: "Stay informed about local weather updates.", audience: "All Users", channels: ["in-app"], status: "Ready", time: "Sample record" },
    { id: 2, title: "New local news stories are available", message: "Read the latest updates from your area.", audience: "All Users", channels: ["in-app"], status: "Ready", time: "Sample record" },
    { id: 3, title: "Weekly reporter briefing", message: "Review this week's editorial announcements.", audience: "Reporters", channels: ["in-app"], status: "Draft", time: "Sample record" },
  ],
};

const seedSettings = {
  platformName: "MSR NEWS",
  defaultLocation: "Hyderabad",
  timezone: "Asia/Kolkata",
  emailNotifications: true,
  breakingNewsAlerts: true,
  editorApprovalRequired: true,
};

const resourceLabels = {
  users: "User Management",
  reporters: "Reporter Management",
  kyc: "KYC Verification",
  submissions: "News Queue",
  articles: "Editor Workspace",
  alerts: "Breaking News",
  categories: "Categories",
  locations: "Location Management",
  notifications: "Notifications",
  settings: "Settings",
};

class AdminDataError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function inTransaction(database, operation) {
  database.exec("BEGIN IMMEDIATE");
  try {
    const result = operation();
    database.exec("COMMIT");
    return result;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

function text(value, label, maxLength, allowEmpty = false) {
  if (typeof value !== "string") {
    throw new AdminDataError(400, `${label} must be text.`);
  }
  const trimmed = value.trim();
  if ((!allowEmpty && !trimmed) || trimmed.length > maxLength) {
    throw new AdminDataError(400, `${label} must be ${allowEmpty ? "at most" : "1 to"} ${maxLength} characters.`);
  }
  return trimmed;
}

function email(value) {
  const normalized = text(value, "Email", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new AdminDataError(400, "Enter a valid email address.");
  }
  return normalized;
}

function phone(value) {
  const normalized = text(value, "Phone number", 20);
  if (!/^(?:\d{10}|\+[1-9]\d{7,14})$/.test(normalized)) {
    throw new AdminDataError(400, "Phone number must be 10 digits or international E.164 format.");
  }
  return normalized;
}

function oneOf(label, options) {
  return (value) => {
    if (!options.includes(value)) {
      throw new AdminDataError(400, `${label} is invalid.`);
    }
    return value;
  };
}

function booleanValue(label) {
  return (value) => {
    if (typeof value !== "boolean") {
      throw new AdminDataError(400, `${label} must be true or false.`);
    }
    return value;
  };
}

function stringArray(label) {
  return (value) => {
    if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string" || entry.length > 500)) {
      throw new AdminDataError(400, `${label} must be a list of text entries.`);
    }
    return value;
  };
}

function channelArray(value) {
  const allowed = ["in-app", "email", "web-push", "sms"];
  if (!Array.isArray(value) || value.length === 0 || value.length > allowed.length ||
      value.some((channel) => !allowed.includes(channel)) || new Set(value).size !== value.length) {
    throw new AdminDataError(400, "Choose one or more valid notification channels.");
  }
  return value;
}

function validateRecord(resource, data, { partial = false, allowIncompletePublished = false } = {}) {
  const fields = recordFields[resource];
  if (!fields || data === null || Array.isArray(data) || typeof data !== "object") {
    throw new AdminDataError(400, "Record must be a JSON object.");
  }
  if (Object.keys(data).length === 0) {
    throw new AdminDataError(400, "Record must contain at least one field.");
  }

  const validated = {};
  for (const [key, value] of Object.entries(data)) {
    if (!Object.hasOwn(fields, key)) {
      throw new AdminDataError(400, `Field "${key}" is not allowed.`);
    }
    validated[key] = fields[key](value);
  }
  if (!partial && (resource === "users" || resource === "reporters")) {
    validated.emailConsent ??= false;
    validated.smsConsent ??= false;
    validated.webPushConsent ??= false;
  }
  if (!partial && resource === "articles") {
    validated.featured ??= false;
    validated.breaking ??= false;
  }
  if (!partial) {
    for (const field of requiredFields[resource]) {
      if (!Object.hasOwn(validated, field)) {
        throw new AdminDataError(400, `Field "${field}" is required.`);
      }
    }
    if (resource === "articles" && !allowIncompletePublished && validated.status === "Published" &&
        ["summary", "content", "category", "location"].some((field) => !validated[field])) {
      throw new AdminDataError(400, "Published articles need a summary, full content, category, and location.");
    }
  }
  return validated;
}

function sendJson(response, status, data, extraHeaders = {}) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  response.end(JSON.stringify(data));
}

function recordFromRow(row) {
  return { ...JSON.parse(row.payload), id: row.id, createdAt: row.created_at };
}

function logAudit(database, admin, action, module) {
  database.prepare(`
    INSERT INTO audit_events (action, actor, module, result, created_at)
    VALUES (?, ?, ?, 'Success', ?)
  `).run(action, admin.name, module, new Date().toISOString());
}

function ensureUnique(database, resource, record, exceptId) {
  const uniqueFields = resource === "users" || resource === "reporters"
    ? ["email"]
    : resource === "categories"
      ? ["name"]
      : resource === "locations"
        ? ["name", "type"]
        : [];
  if (!uniqueFields.length) return;

  const entries = database.prepare("SELECT id, payload FROM admin_records WHERE resource = ?").all(resource);
  const duplicate = entries.some((entry) => {
    if (entry.id === exceptId) return false;
    const existing = JSON.parse(entry.payload);
    return uniqueFields.every((field) =>
      String(existing[field]).toLowerCase() === String(record[field]).toLowerCase()
    );
  });
  if (duplicate) {
    throw new AdminDataError(409, `A ${resource} record with those details already exists.`);
  }
}

export function initializeAdminRecords(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS admin_records (
      resource TEXT NOT NULL,
      id INTEGER NOT NULL,
      payload TEXT NOT NULL CHECK (json_valid(payload)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (resource, id)
    );
    CREATE INDEX IF NOT EXISTS admin_records_resource ON admin_records(resource);
    CREATE TABLE IF NOT EXISTS audit_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      actor TEXT NOT NULL,
      module TEXT NOT NULL,
      result TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
  initializeNotificationDelivery(database);

  inTransaction(database, () => {
    const countForResource = database.prepare("SELECT COUNT(*) AS count FROM admin_records WHERE resource = ?");
    const insertRecord = database.prepare(`
      INSERT INTO admin_records (resource, id, payload, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const [resource, records] of Object.entries(seedCollections)) {
      if (countForResource.get(resource).count > 0) continue;
      records.forEach((record, index) => {
        const { id, ...payload } = record;
        const createdAt = new Date(Date.now() - (records.length - index) * 1000).toISOString();
        insertRecord.run(resource, id, JSON.stringify(payload), createdAt, createdAt);
      });
    }

    if (countForResource.get("settings").count === 0) {
      const now = new Date().toISOString();
      insertRecord.run("settings", 1, JSON.stringify(seedSettings), now, now);
    }

    const notifications = database.prepare(`
      SELECT id, payload FROM admin_records WHERE resource = 'notifications'
    `).all();
    const updateNotification = database.prepare(`
      UPDATE admin_records SET payload = ?, updated_at = ?
      WHERE resource = 'notifications' AND id = ?
    `);
    for (const notification of notifications) {
      const payload = JSON.parse(notification.payload);
      if (!Array.isArray(payload.channels)) {
        payload.channels = ["in-app"];
        updateNotification.run(JSON.stringify(payload), new Date().toISOString(), notification.id);
      }
    }
    const contactRecords = database.prepare(`
      SELECT resource, id, payload FROM admin_records
      WHERE resource IN ('users', 'reporters')
    `).all();
    const updateContact = database.prepare(`
      UPDATE admin_records SET payload = ?, updated_at = ?
      WHERE resource = ? AND id = ?
    `);
    for (const contact of contactRecords) {
      const payload = JSON.parse(contact.payload);
      let changed = false;
      for (const field of ["emailConsent", "smsConsent", "webPushConsent"]) {
        if (typeof payload[field] !== "boolean") {
          payload[field] = false;
          changed = true;
        }
      }
      if (changed) {
        updateContact.run(JSON.stringify(payload), new Date().toISOString(), contact.resource, contact.id);
      }
    }

  });
}

function getSettings(database) {
  const row = database.prepare("SELECT payload FROM admin_records WHERE resource = 'settings' AND id = 1").get();
  return row ? JSON.parse(row.payload) : seedSettings;
}

function validateSettings(settings) {
  const expected = {
    platformName: (value) => text(value, "Platform name", 100),
    defaultLocation: (value) => text(value, "Default location", 120),
    timezone: oneOf("Time zone", ["Asia/Kolkata", "UTC", "America/New_York", "Europe/London"]),
    emailNotifications: booleanValue("Email notifications"),
    breakingNewsAlerts: booleanValue("Breaking news alerts"),
    editorApprovalRequired: booleanValue("Editor approval"),
  };
  if (settings === null || Array.isArray(settings) || typeof settings !== "object") {
    throw new AdminDataError(400, "Settings must be a JSON object.");
  }
  const values = {};
  for (const [field, validator] of Object.entries(expected)) {
    if (!Object.hasOwn(settings, field)) {
      throw new AdminDataError(400, `Setting "${field}" is required.`);
    }
    values[field] = validator(settings[field]);
  }
  if (Object.keys(settings).some((field) => !Object.hasOwn(expected, field))) {
    throw new AdminDataError(400, "Settings contain an unsupported field.");
  }
  return values;
}

function getAnalytics(database, period) {
  const resources = Object.fromEntries(
    Object.keys(recordFields).map((resource) => [
      resource,
      database.prepare("SELECT id, payload, created_at FROM admin_records WHERE resource = ?").all(resource),
    ]),
  );
  const users = resources.users.length;
  const reporters = resources.reporters.length;
  const published = [
    ...resources.submissions.map((row) => JSON.parse(row.payload)),
    ...resources.articles.map((row) => JSON.parse(row.payload)),
  ].filter((record) => record.status === "Published").length;
  const pendingStatuses = new Set([
    "Submitted",
    "Under Review",
    "Requires Correction",
    "Approved",
    "In Review",
    "Pending",
    "Draft",
  ]);
  const pending = [
    ...resources.submissions,
    ...resources.articles,
  ].filter((row) => pendingStatuses.has(JSON.parse(row.payload).status)).length;

  const now = new Date();
  const buckets = period === "12 months" ? 12 : period === "30 days" ? 4 : 7;
  const start = new Date(now);
  let labels;
  if (period === "12 months") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    start.setMonth(start.getMonth() - 11);
    labels = Array.from({ length: buckets }, (_, index) => {
      const month = new Date(start);
      month.setMonth(start.getMonth() + index);
      return month.toLocaleString(undefined, { month: "short" });
    });
  } else if (period === "30 days") {
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 29);
    labels = ["Days 1-7", "Days 8-15", "Days 16-22", "Days 23-30"];
  } else {
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);
    labels = Array.from({ length: buckets }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date.toLocaleString(undefined, { weekday: "short" });
    });
  }
  const submissions = Array(buckets).fill(0);
  const readers = Array(buckets).fill(0);

  const addToBucket = (row, values) => {
    const createdAt = new Date(row.created_at);
    if (createdAt < start || createdAt > now) return;
    let bucket;
    if (period === "12 months") {
      bucket = (createdAt.getFullYear() - start.getFullYear()) * 12 + createdAt.getMonth() - start.getMonth();
    } else {
      const dayIndex = Math.floor((createdAt - start) / (24 * 60 * 60 * 1000));
      bucket = period === "30 days" ? Math.floor((dayIndex / 30) * buckets) : dayIndex;
    }
    if (bucket >= 0 && bucket < buckets) values[bucket] += 1;
  };
  resources.submissions.forEach((row) => addToBucket(row, submissions));
  resources.users.forEach((row) => addToBucket(row, readers));

  return {
    metrics: { users, reporters, published, pending },
    activity: { labels, submissions, readers },
  };
}

export function handleAdminRecords(database, request, response, admin, notificationEnv = process.env) {
  const { pathname, searchParams } = new URL(request.url, "http://localhost");
  if (pathname === "/api/admin/settings") {
    if (request.method === "GET") {
      sendJson(response, 200, { settings: getSettings(database) });
      return true;
    }
    if (request.method === "PUT") {
      const settings = validateSettings(request.body);
      const now = new Date().toISOString();
      inTransaction(database, () => {
        database.prepare(`
          INSERT INTO admin_records (resource, id, payload, created_at, updated_at)
          VALUES ('settings', 1, ?, ?, ?)
          ON CONFLICT(resource, id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at
        `).run(JSON.stringify(settings), now, now);
        logAudit(database, admin, "Updated platform settings", resourceLabels.settings);
      });
      sendJson(response, 200, { settings });
      return true;
    }
  }

  if (pathname === "/api/admin/audit") {
    if (request.method !== "GET") throw new AdminDataError(405, "Audit events are read-only.");
    const events = database.prepare(`
      SELECT id, action, actor, module, result, created_at
      FROM audit_events
      ORDER BY id DESC
      LIMIT 500
    `).all().map((event) => ({
      id: event.id,
      action: event.action,
      actor: event.actor,
      module: event.module,
      result: event.result,
      time: new Date(event.created_at).toLocaleString(),
      createdAt: event.created_at,
    }));
    sendJson(response, 200, { events });
    return true;
  }

  if (pathname === "/api/admin/analytics") {
    if (request.method !== "GET") throw new AdminDataError(405, "Analytics are read-only.");
    const period = searchParams.get("period") || "7 days";
    if (!["7 days", "30 days", "12 months"].includes(period)) {
      throw new AdminDataError(400, "Reporting period is invalid.");
    }
    sendJson(response, 200, getAnalytics(database, period));
    return true;
  }

  if (pathname === "/api/admin/notifications/status") {
    if (request.method !== "GET") throw new AdminDataError(405, "Method not allowed.");
    sendJson(response, 200, getNotificationDeliveryStatus(notificationEnv));
    return true;
  }

  const sendMatch = pathname.match(/^\/api\/admin\/notifications\/(\d+)\/send$/);
  if (sendMatch) {
    if (request.method !== "POST") throw new AdminDataError(405, "Method not allowed.");
    if (request.body?.confirm !== true) {
      throw new AdminDataError(400, "Confirm notification delivery before sending.");
    }
    const notificationId = Number(sendMatch[1]);
    if (!Number.isSafeInteger(notificationId) || notificationId < 1) {
      throw new AdminDataError(400, "Notification ID is invalid.");
    }
    const row = database.prepare(`
      SELECT id, payload FROM admin_records WHERE resource = 'notifications' AND id = ?
    `).get(notificationId);
    if (!row) throw new AdminDataError(404, "Notification not found.");
    const notification = { ...JSON.parse(row.payload), id: row.id };
    if (notification.status !== "Ready" && notification.status !== "Failed" && notification.status !== "Partially Sent") {
      throw new AdminDataError(409, "Only ready or previously failed notifications can be sent.");
    }
    return deliverNotification(database, notification, admin, notificationEnv)
      .then((result) => {
        const updatedRow = database.prepare(`
          SELECT id, payload, created_at FROM admin_records WHERE resource = 'notifications' AND id = ?
        `).get(notificationId);
        sendJson(response, 200, { ...result, item: recordFromRow(updatedRow) });
        return true;
      });
  }

  const deliveryMatch = pathname.match(/^\/api\/admin\/notifications\/(\d+)\/deliveries$/);
  if (deliveryMatch) {
    if (request.method !== "GET") throw new AdminDataError(405, "Method not allowed.");
    const notificationId = Number(deliveryMatch[1]);
    const notificationExists = database.prepare(`
      SELECT 1 AS has_record FROM admin_records WHERE resource = 'notifications' AND id = ?
    `).get(notificationId);
    if (!notificationExists) throw new AdminDataError(404, "Notification not found.");
    const deliveries = database.prepare(`
      SELECT channel, status, COUNT(*) AS count, MAX(created_at) AS latest
      FROM notification_deliveries
      WHERE notification_id = ?
      GROUP BY channel, status
    `).all(notificationId);
    sendJson(response, 200, { deliveries });
    return true;
  }

  const match = pathname.match(/^\/api\/admin\/records\/([a-z]+)(?:\/(\d+))?$/);
  if (!match) return false;
  const [, resource, idText] = match;
  if (!Object.hasOwn(recordFields, resource)) {
    throw new AdminDataError(404, "Admin collection not found.");
  }

  if (request.method === "GET" && !idText) {
    const items = database.prepare(`
      SELECT id, payload, created_at FROM admin_records
      WHERE resource = ?
      ORDER BY created_at ASC, id ASC
    `).all(resource).map(recordFromRow);
    sendJson(response, 200, { items });
    return true;
  }

  if (request.method === "POST" && !idText) {
    const item = validateRecord(resource, request.body);
    const created = inTransaction(database, () => {
      ensureUnique(database, resource, item);
      const nextId = database.prepare("SELECT COALESCE(MAX(id), 0) + 1 AS id FROM admin_records WHERE resource = ?").get(resource).id;
      const now = new Date().toISOString();
      const payload = JSON.stringify(item);
      database.prepare(`
        INSERT INTO admin_records (resource, id, payload, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(resource, nextId, payload, now, now);
      logAudit(database, admin, `Created ${resource} record`, resourceLabels[resource]);
      return { ...item, id: nextId, createdAt: now };
    });
    sendJson(response, 201, { item: created });
    return true;
  }

  const id = Number(idText);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new AdminDataError(400, "Record ID is invalid.");
  }
  if (request.method === "PATCH") {
    const changes = validateRecord(resource, request.body, { partial: true });
    const updated = inTransaction(database, () => {
      const existingRow = database.prepare(`
        SELECT id, payload, created_at FROM admin_records WHERE resource = ? AND id = ?
      `).get(resource, id);
      if (!existingRow) throw new AdminDataError(404, "Record not found.");
      const current = JSON.parse(existingRow.payload);
      const merged = validateRecord(resource, { ...current, ...changes }, { allowIncompletePublished: true });
      if (resource === "articles" && changes.status === "Published" &&
          ["summary", "content", "category", "location"].some((field) => !merged[field])) {
        throw new AdminDataError(400, "Published articles need a summary, full content, category, and location.");
      }
      ensureUnique(database, resource, merged, id);
      const now = new Date().toISOString();
      database.prepare(`
        UPDATE admin_records SET payload = ?, updated_at = ?
        WHERE resource = ? AND id = ?
      `).run(JSON.stringify(merged), now, resource, id);
      logAudit(database, admin, `Updated ${resource} record`, resourceLabels[resource]);
      return database.prepare(`
        SELECT id, payload, created_at FROM admin_records WHERE resource = ? AND id = ?
      `).get(resource, id);
    });
    sendJson(response, 200, { item: recordFromRow(updated) });
    return true;
  }

  if (request.method === "DELETE") {
    inTransaction(database, () => {
      const result = database.prepare("DELETE FROM admin_records WHERE resource = ? AND id = ?").run(resource, id);
      if (result.changes === 0) throw new AdminDataError(404, "Record not found.");
      logAudit(database, admin, `Deleted ${resource} record`, resourceLabels[resource]);
    });
    sendJson(response, 200, { ok: true });
    return true;
  }

  throw new AdminDataError(405, "Method not allowed.");
}
