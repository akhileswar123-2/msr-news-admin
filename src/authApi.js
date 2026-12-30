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
    throw new Error("Cannot reach the authentication backend. Start it with npm run dev:api.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The authentication backend returned an invalid response.");
  }

  if (!response.ok) {
    const error = new Error(result.message || `Authentication request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return result;
}

export async function getCurrentAdmin() {
  try {
    const { user } = await request("/api/auth/me");
    return user;
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export async function loginAdmin(credentials) {
  const { user } = await request("/api/auth/login", {
    method: "POST",
    body: credentials,
  });
  return user;
}

export async function signupAdmin(details) {
  const { user } = await request("/api/auth/signup", {
    method: "POST",
    body: details,
  });
  return user;
}

export async function logoutAdmin() {
  await request("/api/auth/logout", { method: "POST", body: {} });
}
