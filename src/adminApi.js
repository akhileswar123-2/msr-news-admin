async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the admin backend. Start it with npm run dev:api.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The admin backend returned an invalid response.");
  }

  if (!response.ok) {
    const error = new Error(result.message || `Admin request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return result;
}

export async function getAdminCollection(resource) {
  const { items } = await request(`/api/admin/records/${resource}`);
  return items;
}

export async function createAdminRecord(resource, record) {
  const { item } = await request(`/api/admin/records/${resource}`, {
    method: "POST",
    body: record,
  });
  return item;
}

export async function updateAdminRecord(resource, id, updates) {
  const { item } = await request(`/api/admin/records/${resource}/${id}`, {
    method: "PATCH",
    body: updates,
  });
  return item;
}

export async function deleteAdminRecord(resource, id) {
  await request(`/api/admin/records/${resource}/${id}`, { method: "DELETE" });
}

export async function getAdminSettings() {
  const { settings } = await request("/api/admin/settings");
  return settings;
}

export async function saveAdminSettings(settings) {
  const { settings: savedSettings } = await request("/api/admin/settings", {
    method: "PUT",
    body: settings,
  });
  return savedSettings;
}

export async function getAuditEvents() {
  const { events } = await request("/api/admin/audit");
  return events;
}

export async function getNotificationDeliveryStatus() {
  return request("/api/admin/notifications/status");
}

export async function sendAdminNotification(id) {
  return request(`/api/admin/notifications/${id}/send`, {
    method: "POST",
    body: { confirm: true },
  });
}

export async function getAnalytics(period) {
  return request(`/api/admin/analytics?period=${encodeURIComponent(period)}`);
}
