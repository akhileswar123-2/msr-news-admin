import assert from "node:assert/strict";
import test from "node:test";
import { createAuthServer, resetAdminPassword } from "./auth.js";

async function startTestServer(t, options) {
  const app = createAuthServer({ databasePath: ":memory:", ...options });
  await new Promise((resolveListen, rejectListen) => {
    app.server.once("error", rejectListen);
    app.server.listen(0, "127.0.0.1", resolveListen);
  });
  t.after(() => app.close());
  return `http://127.0.0.1:${app.server.address().port}`;
}

async function postJson(baseUrl, path, body, cookie) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "http://localhost:5173",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

test("signup, login, session restore, and logout work", async (t) => {
  const baseUrl = await startTestServer(t, { signupKey: "test-invite" });
  const signupResponse = await postJson(baseUrl, "/api/auth/signup", {
    name: "QA Admin",
    email: "qa@example.com",
    password: "correct-horse-42",
    signupCode: "test-invite",
  });
  assert.equal(signupResponse.status, 201);
  const signupBody = await signupResponse.json();
  assert.equal(signupBody.user.role, "Super Admin");
  assert.equal("password" in signupBody.user, false);

  const sessionCookie = signupResponse.headers.get("set-cookie").split(";")[0];
  assert.match(signupResponse.headers.get("set-cookie"), /HttpOnly/i);
  const sessionResponse = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: sessionCookie },
  });
  assert.equal(sessionResponse.status, 200);
  assert.equal((await sessionResponse.json()).user.email, "qa@example.com");

  const badLogin = await postJson(baseUrl, "/api/auth/login", {
    email: "qa@example.com",
    password: "wrong-password",
  });
  assert.equal(badLogin.status, 401);

  const loginResponse = await postJson(baseUrl, "/api/auth/login", {
    email: "QA@example.com",
    password: "correct-horse-42",
  });
  assert.equal(loginResponse.status, 200);
  const loginCookie = loginResponse.headers.get("set-cookie").split(";")[0];

  const logoutResponse = await postJson(baseUrl, "/api/auth/logout", {}, loginCookie);
  assert.equal(logoutResponse.status, 200);
  const afterLogout = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: loginCookie },
  });
  assert.equal(afterLogout.status, 401);
});

test("local first-admin bootstrap is allowed once and later signup requires a key", async (t) => {
  const baseUrl = await startTestServer(t, { signupKey: "" });
  const firstSignup = await postJson(baseUrl, "/api/auth/signup", {
    name: "First Admin",
    email: "first@example.com",
    password: "secure-password-1",
  });
  assert.equal(firstSignup.status, 201);

  const secondSignup = await postJson(baseUrl, "/api/auth/signup", {
    name: "Second Admin",
    email: "second@example.com",
    password: "secure-password-2",
  });
  assert.equal(secondSignup.status, 403);
});

test("production signup requires an admin signup key", async (t) => {
  const baseUrl = await startTestServer(t, { signupKey: "", isProduction: true });
  const response = await postJson(baseUrl, "/api/auth/signup", {
    name: "Admin",
    email: "admin@example.com",
    password: "secure-password-1",
  });
  assert.equal(response.status, 403);
  assert.match((await response.json()).message, /ADMIN_SIGNUP_KEY/);
});

test("admin collections require a session and persist validated CRUD changes", async (t) => {
  const baseUrl = await startTestServer(t, { signupKey: "test-invite" });
  const unauthenticated = await fetch(`${baseUrl}/api/admin/records/users`);
  assert.equal(unauthenticated.status, 401);

  const signupResponse = await postJson(baseUrl, "/api/auth/signup", {
    name: "QA Admin",
    email: "qa@example.com",
    password: "correct-horse-42",
    signupCode: "test-invite",
  });
  const cookie = signupResponse.headers.get("set-cookie").split(";")[0];
  const headers = {
    "Content-Type": "application/json",
    Origin: "http://localhost:5173",
    Cookie: cookie,
  };

  const initialResponse = await fetch(`${baseUrl}/api/admin/records/users`, { headers });
  assert.equal(initialResponse.status, 200);
  const initialUsers = (await initialResponse.json()).items;
  assert.equal(initialUsers.length, 3);
  assert.ok(initialUsers.every((user) => user.emailConsent === false && user.smsConsent === false));

  const invalidDeliveryState = await fetch(`${baseUrl}/api/admin/records/notifications`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: "Test message",
      message: "Message delivery is not configured.",
      audience: "All Users",
      channels: [],
      status: "Ready",
      time: "Now",
    }),
  });
  assert.equal(invalidDeliveryState.status, 400);

  const createResponse = await fetch(`${baseUrl}/api/admin/records/users`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: "Taylor News",
      email: "taylor@example.com",
      phone: "1234567890",
      location: "Hyderabad",
      status: "Active",
    }),
  });
  assert.equal(createResponse.status, 201);
  const created = (await createResponse.json()).item;
  assert.equal(created.id, 4);
  assert.equal(created.emailConsent, false);
  assert.equal(created.smsConsent, false);

  const updateResponse = await fetch(`${baseUrl}/api/admin/records/users/${created.id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ status: "Blocked" }),
  });
  assert.equal(updateResponse.status, 200);
  const updatedUser = (await updateResponse.json()).item;
  assert.equal(updatedUser.status, "Blocked");
  assert.equal(updatedUser.emailConsent, false);
  assert.equal(updatedUser.smsConsent, false);

  const duplicateResponse = await fetch(`${baseUrl}/api/admin/records/users`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: "Duplicate User",
      email: "taylor@example.com",
      phone: "1234567891",
      location: "Hyderabad",
      status: "Active",
    }),
  });
  assert.equal(duplicateResponse.status, 409);

  const deleteResponse = await fetch(`${baseUrl}/api/admin/records/users/${created.id}`, {
    method: "DELETE",
    headers,
  });
  assert.equal(deleteResponse.status, 200);

  const auditResponse = await fetch(`${baseUrl}/api/admin/audit`, { headers });
  const events = (await auditResponse.json()).events;
  assert.ok(events.some((event) => event.action === "Created users record"));
  assert.ok(events.some((event) => event.action === "Deleted users record"));

  const updatedSettings = {
    platformName: "MSR Local",
    defaultLocation: "Hyderabad",
    timezone: "Asia/Kolkata",
    emailNotifications: false,
    breakingNewsAlerts: true,
    editorApprovalRequired: true,
  };
  const settingsResponse = await fetch(`${baseUrl}/api/admin/settings`, {
    method: "PUT",
    headers,
    body: JSON.stringify(updatedSettings),
  });
  assert.equal(settingsResponse.status, 200);
  assert.deepEqual((await settingsResponse.json()).settings, updatedSettings);
  const analyticsResponse = await fetch(`${baseUrl}/api/admin/analytics?period=12%20months`, { headers });
  const analytics = await analyticsResponse.json();
  assert.equal(analytics.metrics.users, 3);
  assert.equal(analytics.activity.labels.length, 12);
});

test("public article feed exposes only complete published articles without admin auth", async (t) => {
  const baseUrl = await startTestServer(t, { signupKey: "test-invite" });
  const signupResponse = await postJson(baseUrl, "/api/auth/signup", {
    name: "QA Admin",
    email: "qa@example.com",
    password: "correct-horse-42",
    signupCode: "test-invite",
  });
  const cookie = signupResponse.headers.get("set-cookie").split(";")[0];
  const headers = {
    "Content-Type": "application/json",
    Origin: "http://localhost:5173",
    Cookie: cookie,
  };
  const initialFeed = await fetch(`${baseUrl}/api/public/articles`);
  assert.equal(initialFeed.status, 200);
  assert.deepEqual((await initialFeed.json()).articles, []);

  const incompleteArticle = await fetch(`${baseUrl}/api/admin/records/articles`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: "Incomplete story",
      editor: "QA Editor",
      status: "Published",
    }),
  });
  assert.equal(incompleteArticle.status, 400);

  const article = {
    title: "Community library opens",
    editor: "QA Editor",
    status: "Draft",
    summary: "A new library has opened in the city.",
    content: "The community library opened on Monday.",
    category: "Local News",
    location: "Hyderabad",
    district: "Hyderabad",
    language: "en",
    reporter: "Staff Reporter",
    featured: true,
    breaking: false,
  };
  const draftResponse = await fetch(`${baseUrl}/api/admin/records/articles`, {
    method: "POST",
    headers,
    body: JSON.stringify(article),
  });
  assert.equal(draftResponse.status, 201);
  const draft = (await draftResponse.json()).item;
  assert.deepEqual((await (await fetch(`${baseUrl}/api/public/articles`)).json()).articles, []);

  const publishResponse = await fetch(`${baseUrl}/api/admin/records/articles/${draft.id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ status: "Published" }),
  });
  assert.equal(publishResponse.status, 200);
  const feedResponse = await fetch(`${baseUrl}/api/public/articles`);
  assert.equal(feedResponse.status, 200);
  const published = (await feedResponse.json()).articles;
  assert.equal(published.length, 1);
  assert.equal(published[0].id, String(draft.id));
  assert.equal(published[0].headline, article.title);
  assert.equal(published[0].content, article.content);
  assert.equal(published[0].reporter, article.reporter);
  assert.equal(published[0].status, "published");
  assert.equal("editor" in published[0], false);
});

test("notification delivery remains gated and requires opted-in recipients", async (t) => {
  const baseUrl = await startTestServer(t, {
    signupKey: "test-invite",
    notificationEnv: {},
  });
  const signupResponse = await postJson(baseUrl, "/api/auth/signup", {
    name: "QA Admin",
    email: "qa@example.com",
    password: "correct-horse-42",
    signupCode: "test-invite",
  });
  const cookie = signupResponse.headers.get("set-cookie").split(";")[0];
  const headers = {
    "Content-Type": "application/json",
    Origin: "http://localhost:5173",
    Cookie: cookie,
  };
  const statusResponse = await fetch(`${baseUrl}/api/admin/notifications/status`, { headers });
  assert.equal(statusResponse.status, 200);
  const providerStatus = await statusResponse.json();
  assert.equal(providerStatus.liveSendingEnabled, false);
  assert.equal(providerStatus.channels.email.enabled, false);

  const createResponse = await fetch(`${baseUrl}/api/admin/records/notifications`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: "Test email",
      message: "Must not be sent in tests.",
      audience: "All Users",
      channels: ["email"],
      status: "Ready",
      time: "Ready for delivery",
    }),
  });
  assert.equal(createResponse.status, 201);
  const notification = (await createResponse.json()).item;
  const disabledSend = await postJson(
    baseUrl,
    `/api/admin/notifications/${notification.id}/send`,
    { confirm: true },
    cookie,
  );
  assert.equal(disabledSend.status, 503);

  const optedOutServer = await startTestServer(t, {
    signupKey: "test-invite",
    notificationEnv: {
      NOTIFICATIONS_LIVE_SENDS: "true",
      RESEND_API_KEY: "test-key-not-used",
      NOTIFICATION_FROM_EMAIL: "news@example.com",
    },
  });
  const optedOutSignup = await postJson(optedOutServer, "/api/auth/signup", {
    name: "QA Admin 2",
    email: "qa2@example.com",
    password: "correct-horse-42",
    signupCode: "test-invite",
  });
  const optedOutCookie = optedOutSignup.headers.get("set-cookie").split(";")[0];
  const optedOutHeaders = { ...headers, Cookie: optedOutCookie };
  const configuredStatusResponse = await fetch(`${optedOutServer}/api/admin/notifications/status`, {
    headers: optedOutHeaders,
  });
  const configuredStatus = await configuredStatusResponse.json();
  assert.equal(configuredStatus.channels.email.configured, true);
  assert.equal(configuredStatus.channels.email.enabled, true);
  const optedOutCreate = await fetch(`${optedOutServer}/api/admin/records/notifications`, {
    method: "POST",
    headers: optedOutHeaders,
    body: JSON.stringify({
      title: "Test email",
      message: "Must not be sent to opted-out recipients.",
      audience: "All Users",
      channels: ["email"],
      status: "Ready",
      time: "Ready for delivery",
    }),
  });
  const optedOutNotification = (await optedOutCreate.json()).item;
  const noRecipients = await postJson(
    optedOutServer,
    `/api/admin/notifications/${optedOutNotification.id}/send`,
    { confirm: true },
    optedOutCookie,
  );
  assert.equal(noRecipients.status, 409);
  const deliveries = await fetch(
    `${optedOutServer}/api/admin/notifications/${optedOutNotification.id}/deliveries`,
    { headers: optedOutHeaders },
  );
  assert.deepEqual((await deliveries.json()).deliveries, []);
});

test("admin writes reject unexpected origins and malformed settings", async (t) => {
  const baseUrl = await startTestServer(t, { signupKey: "test-invite" });
  const signupResponse = await postJson(baseUrl, "/api/auth/signup", {
    name: "QA Admin",
    email: "qa@example.com",
    password: "correct-horse-42",
    signupCode: "test-invite",
  });
  const cookie = signupResponse.headers.get("set-cookie").split(";")[0];

  const forbidden = await fetch(`${baseUrl}/api/admin/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://attacker.example",
      Cookie: cookie,
    },
    body: JSON.stringify({}),
  });
  assert.equal(forbidden.status, 403);

  const invalid = await fetch(`${baseUrl}/api/admin/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Origin: "http://localhost:5173",
      Cookie: cookie,
    },
    body: JSON.stringify({ platformName: "Incomplete settings" }),
  });
  assert.equal(invalid.status, 400);
});

test("local password reset changes credentials and revokes existing sessions", async (t) => {
  const app = createAuthServer({ databasePath: ":memory:", signupKey: "test-invite" });
  await new Promise((resolveListen, rejectListen) => {
    app.server.once("error", rejectListen);
    app.server.listen(0, "127.0.0.1", resolveListen);
  });
  t.after(() => app.close());
  const baseUrl = `http://127.0.0.1:${app.server.address().port}`;
  const signupResponse = await postJson(baseUrl, "/api/auth/signup", {
    name: "QA Admin",
    email: "qa@example.com",
    password: "correct-horse-42",
    signupCode: "test-invite",
  });
  const cookie = signupResponse.headers.get("set-cookie").split(";")[0];

  assert.equal(resetAdminPassword(app.database, "qa@example.com", "new-secure-password").email, "qa@example.com");
  const expiredSession = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } });
  assert.equal(expiredSession.status, 401);

  const oldPasswordLogin = await postJson(baseUrl, "/api/auth/login", {
    email: "qa@example.com",
    password: "correct-horse-42",
  });
  assert.equal(oldPasswordLogin.status, 401);
  const newPasswordLogin = await postJson(baseUrl, "/api/auth/login", {
    email: "qa@example.com",
    password: "new-secure-password",
  });
  assert.equal(newPasswordLogin.status, 200);
});
