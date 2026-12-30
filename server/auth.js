import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import express from "express";
import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { handleAdminRecords, initializeAdminRecords } from "./adminRecords.js";

const SESSION_COOKIE = "msr_admin_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const PASSWORD_HASH_BYTES = 64;
const PASSWORD_MIN_LENGTH = 8;
const MAX_BODY_BYTES = 128 * 1024;
const MAX_ATTEMPTS = 8;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function hashText(value) {
  return createHash("sha256").update(value).digest();
}

function stringsMatch(left, right) {
  return timingSafeEqual(hashText(left), hashText(right));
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

function readJson(request) {
  const body = request.body ?? {};
  if (body === null || Array.isArray(body) || typeof body !== "object") {
    throw new HttpError(400, "Request body must be a JSON object.");
  }
  return body;
}

function readCookie(request, name) {
  const prefix = `${name}=`;
  const cookie = (request.headers.cookie || "")
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : "";
}

function serializeSessionCookie(token, { secure, maxAge }) {
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

function publicAdmin(admin) {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };
}

export function resetAdminPassword(database, email, password) {
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
    throw new HttpError(400, "Enter a valid admin email address.");
  }
  if (typeof password !== "string" || password.length < PASSWORD_MIN_LENGTH || password.length > 256) {
    throw new HttpError(400, `Password must be between ${PASSWORD_MIN_LENGTH} and 256 characters.`);
  }

  const admin = database.prepare("SELECT id, email FROM admins WHERE email = ?").get(normalizedEmail);
  if (!admin) throw new HttpError(404, "No admin account exists for that email address.");

  const salt = randomBytes(16);
  const passwordHash = scryptSync(password, salt, PASSWORD_HASH_BYTES);
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(`
      UPDATE admins SET password_salt = ?, password_hash = ? WHERE id = ?
    `).run(salt.toString("hex"), passwordHash.toString("hex"), admin.id);
    database.prepare("DELETE FROM sessions WHERE admin_id = ?").run(admin.id);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
  return { email: admin.email };
}

export function createAuthServer({
  databasePath = process.env.DATABASE_PATH || "data/msr-admin.sqlite",
  signupKey = process.env.ADMIN_SIGNUP_KEY || "",
  allowedOrigin = process.env.APP_ORIGIN || "http://localhost:5173",
  isProduction = process.env.NODE_ENV === "production",
  notificationEnv = process.env,
} = {}) {
  const resolvedDatabasePath = databasePath === ":memory:" ? databasePath : resolve(databasePath);
  if (resolvedDatabasePath !== ":memory:") {
    mkdirSync(dirname(resolvedDatabasePath), { recursive: true });
  }
  const database = new DatabaseSync(resolvedDatabasePath);
  database.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
  `);
  initializeAdminRecords(database);

  const attempts = new Map();
  const secureCookie = isProduction;

  function getAttemptDelay(address) {
    const record = attempts.get(address);
    if (!record || record.resetAt <= Date.now()) {
      attempts.delete(address);
      return 0;
    }
    return record.count >= MAX_ATTEMPTS
      ? Math.ceil((record.resetAt - Date.now()) / 1000)
      : 0;
  }

  function recordFailedAttempt(address) {
    const current = attempts.get(address);
    if (!current || current.resetAt <= Date.now()) {
      attempts.set(address, { count: 1, resetAt: Date.now() + ATTEMPT_WINDOW_MS });
      return;
    }
    current.count += 1;
  }

  function issueSession(adminId) {
    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
    database.prepare("INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)")
      .run(tokenHash, adminId, expiresAt);
    return token;
  }

  function findSessionAdmin(request) {
    const token = readCookie(request, SESSION_COOKIE);
    if (!token) return null;

    const tokenHash = createHash("sha256").update(token).digest("hex");
    const row = database.prepare(`
      SELECT admins.id, admins.name, admins.email, admins.role, sessions.expires_at
      FROM sessions
      JOIN admins ON admins.id = sessions.admin_id
      WHERE sessions.token_hash = ?
    `).get(tokenHash);

    if (!row) return null;
    if (row.expires_at <= Date.now()) {
      database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
      return null;
    }
    return row;
  }

  async function handleRequest(request, response) {
    const url = new URL(request.url, "http://localhost");
    if (request.method === "GET" && url.pathname === "/api/health") {
      sendJson(response, 200, { ok: true });
      return;
    }

    if (request.method === "GET" && url.pathname === "/api/public/articles") {
      const articles = database.prepare(`
        SELECT id, payload, created_at FROM admin_records
        WHERE resource = 'articles'
        ORDER BY created_at DESC, id DESC
      `).all()
        .map((row) => ({ ...JSON.parse(row.payload), id: row.id, createdAt: row.created_at }))
        .filter((article) => article.status === "Published" &&
          ["summary", "content", "category", "location"].every((field) =>
            typeof article[field] === "string" && article[field].trim()
          ))
        .map((article) => ({
          id: String(article.id),
          headline: article.title,
          summary: article.summary,
          content: article.content,
          category: article.category,
          location: article.location,
          district: article.district || "",
          language: article.language || "en",
          reporter: article.reporter || article.editor,
          date: article.createdAt,
          status: "published",
          featured: article.featured === true,
          breaking: article.breaking === true,
        }));
      sendJson(response, 200, { articles });
      return;
    }

    if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
      const origin = request.headers.origin;
      if (origin && origin !== allowedOrigin) {
        throw new HttpError(403, "Request origin is not allowed.");
      }
    }

    if (url.pathname.startsWith("/api/admin/")) {
      const admin = findSessionAdmin(request);
      if (!admin) {
        sendJson(response, 401, { message: "Not authenticated." });
        return;
      }
      if (!await handleAdminRecords(database, request, response, admin, notificationEnv)) {
        sendJson(response, 404, { message: "Not found." });
      }
      return;
    }

    if (!url.pathname.startsWith("/api/auth/")) {
      sendJson(response, 404, { message: "Not found." });
      return;
    }

    if (request.method === "GET" && url.pathname === "/api/auth/me") {
      const admin = findSessionAdmin(request);
      if (!admin) {
        sendJson(response, 401, { message: "Not authenticated." });
        return;
      }
      sendJson(response, 200, { user: publicAdmin(admin) });
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/auth/signup") {
      const body = await readJson(request);
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const password = typeof body.password === "string" ? body.password : "";
      const providedSignupKey = typeof body.signupCode === "string" ? body.signupCode : "";

      if (!name || name.length > 100) {
        throw new HttpError(400, "Enter a name of 1 to 100 characters.");
      }
      if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
        throw new HttpError(400, "Enter a valid email address.");
      }
      if (password.length < PASSWORD_MIN_LENGTH || password.length > 256) {
        throw new HttpError(400, `Password must be between ${PASSWORD_MIN_LENGTH} and 256 characters.`);
      }

      const adminCount = database.prepare("SELECT COUNT(*) AS count FROM admins").get().count;
      const localBootstrap = adminCount === 0 && !isProduction && !signupKey;
      if (!localBootstrap) {
        if (!signupKey) {
          throw new HttpError(403, "Admin signup is disabled. Configure ADMIN_SIGNUP_KEY on the API server.");
        }
        const address = request.socket.remoteAddress || "unknown";
        const retryAfter = getAttemptDelay(address);
        if (retryAfter) {
          sendJson(response, 429, { message: "Too many signup attempts. Try again later." }, { "Retry-After": String(retryAfter) });
          return;
        }
        if (!stringsMatch(providedSignupKey, signupKey)) {
          recordFailedAttempt(address);
          throw new HttpError(403, "Invalid admin signup code.");
        }
      }

      const salt = randomBytes(16);
      const passwordHash = scryptSync(password, salt, PASSWORD_HASH_BYTES);
      let result;
      try {
        result = database.prepare(`
          INSERT INTO admins (name, email, password_salt, password_hash, role)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          name,
          email,
          salt.toString("hex"),
          passwordHash.toString("hex"),
          adminCount === 0 ? "Super Admin" : "Admin",
        );
      } catch (error) {
        if (String(error.message).includes("UNIQUE constraint failed: admins.email")) {
          throw new HttpError(409, "An account with this email already exists.");
        }
        throw error;
      }

      const admin = database.prepare("SELECT id, name, email, role FROM admins WHERE id = ?").get(result.lastInsertRowid);
      const token = issueSession(admin.id);
      sendJson(response, 201, { user: publicAdmin(admin) }, {
        "Set-Cookie": serializeSessionCookie(token, { secure: secureCookie, maxAge: SESSION_TTL_SECONDS }),
      });
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/auth/login") {
      const body = await readJson(request);
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const password = typeof body.password === "string" ? body.password : "";
      if (email.length > 254 || !EMAIL_PATTERN.test(email) || password.length === 0 || password.length > 256) {
        throw new HttpError(400, "Enter a valid email address and password.");
      }

      const address = request.socket.remoteAddress || "unknown";
      const retryAfter = getAttemptDelay(address);
      if (retryAfter) {
        sendJson(response, 429, { message: "Too many login attempts. Try again later." }, { "Retry-After": String(retryAfter) });
        return;
      }

      const admin = database.prepare(`
        SELECT id, name, email, role, password_salt, password_hash
        FROM admins WHERE email = ?
      `).get(email);
      const passwordSalt = admin
        ? Buffer.from(admin.password_salt, "hex")
        : "invalid-user-salt";
      const passwordHash = scryptSync(password, passwordSalt, PASSWORD_HASH_BYTES);
      const passwordMatches = admin
        ? timingSafeEqual(passwordHash, Buffer.from(admin.password_hash, "hex"))
        : false;
      if (!admin || !passwordMatches) {
        recordFailedAttempt(address);
        throw new HttpError(401, "Invalid email or password.");
      }

      attempts.delete(address);
      const token = issueSession(admin.id);
      sendJson(response, 200, { user: publicAdmin(admin) }, {
        "Set-Cookie": serializeSessionCookie(token, { secure: secureCookie, maxAge: SESSION_TTL_SECONDS }),
      });
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/auth/logout") {
      const token = readCookie(request, SESSION_COOKIE);
      if (token) {
        const tokenHash = createHash("sha256").update(token).digest("hex");
        database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
      }
      sendJson(response, 200, { ok: true }, {
        "Set-Cookie": serializeSessionCookie("", { secure: secureCookie, maxAge: 0 }),
      });
      return;
    }

    sendJson(response, 404, { message: "Not found." });
  }

  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: MAX_BODY_BYTES }));
  app.use((request, response, next) => {
    handleRequest(request, response).catch(next);
  });
  app.use((error, request, response, next) => {
    if (response.headersSent) {
      next(error);
      return;
    }

    const status = Number.isInteger(error.status)
      ? error.status
      : error.statusCode === 413
        ? 413
        : error instanceof SyntaxError
          ? 400
          : 500;
    if (status >= 500 && status !== 503) console.error("Admin API request failed:", error);
    const message = Number.isInteger(error.status)
      ? error.message
      : status === 413
        ? "Request body is too large."
        : status === 400
          ? "Request body must be valid JSON."
          : "An unexpected server error occurred.";
    sendJson(response, status, { message });
  });
  const server = createServer(app);

  return {
    server,
    database,
    close() {
      return new Promise((resolveClose, rejectClose) => {
        server.close((error) => {
          if (error) {
            rejectClose(error);
            return;
          }
          database.close();
          resolveClose();
        });
      });
    },
  };
}
