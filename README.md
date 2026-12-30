# MSR News Admin

## Requirements

- Node.js 22.13 or newer

## Run locally

1. In one terminal, start the authentication API:

   ```sh
   npm run dev:api
   ```

2. In another terminal, start the React app:

   ```sh
   npm run dev
   ```

Open the Vite URL shown in the second terminal. Vite proxies `/api` requests to the local API on port 3001.

The API stores admins, sessions, admin records, settings, and audit events in `data/msr-admin.sqlite`. That file is ignored by Git. On a fresh local database, the first signup creates the Super Admin. Further signups require an `ADMIN_SIGNUP_KEY` configured in `.env`; copy `.env.example` as a starting point and choose a long, unique value.

If authentication shows an API-unavailable message or the browser reports a 502, keep `npm run dev:api` running in its own terminal and verify `http://127.0.0.1:3001/api/health` returns `{"ok":true}`.

On startup, the API adds its tables without deleting existing accounts or data. It inserts sample records only into empty collections. Replace those sample records with real data before using the app operationally.

Login sessions use HttpOnly, SameSite=Lax cookies. Passwords are salted and hashed with Node.js `scrypt`. Login is rate-limited. Email-based password reset and social login remain unconfigured because this project has no email delivery or OAuth provider.

## Admin access and recovery

- The application never displays or generates a shared admin password.
- If you have an existing admin account, use its email and password on the login screen.
- To recover an account when you have access to the project machine, stop the API and run `npm run admin:reset-password` in an interactive terminal. Enter the account email and choose a new password at the hidden prompts. This preserves application records and revokes that account's existing sessions.
- To invite another admin, set a private `ADMIN_SIGNUP_KEY` in `.env`, restart the API, and sign up with that code. Never commit `.env` or share the key publicly.

## Persisted admin data

The admin API stores and protects Users, Reporters, KYC records, News Queue submissions, Editor Workspace articles, Breaking News alerts, Categories, Locations, Notifications, Settings, Audit Log events, and Analytics inputs in SQLite. Admin collection changes and settings updates are recorded in the audit log.

Notifications are saved in SQLite and can select Resend email, Firebase Cloud Messaging, Twilio SMS, or an admin-only saved record. Provider credentials are read from `.env`; live sends remain disabled unless `NOTIFICATIONS_LIVE_SENDS=true` is explicitly set. Email/SMS sends only target records with the corresponding consent flag; SMS additionally requires an E.164 number. Web push requires a connected client app to register tokens, which this admin-only repository does not yet include. Delivery uses an explicit confirmation, records provider results without storing raw recipient addresses in delivery logs, and avoids retrying recipients already marked sent.

Before enabling delivery, verify the sender domain/phone and provider accounts, add real recipient data, capture and document consent and opt-out handling, test with controlled recipients, and follow applicable privacy and messaging laws. No provider sends occur in local tests. Published Editor Workspace articles are available to the public news frontend through a read-only API. Drafts and other admin records are never returned by that endpoint. KYC document uploads/previews are not configured; do not enter real identity documents into this prototype.

For production, set `NODE_ENV=production`, configure `ADMIN_SIGNUP_KEY`, `APP_ORIGIN`, `DATABASE_PATH`, `HOST`, and `PORT`, and serve the frontend and API through the same HTTPS origin. Do not expose the API directly without a trusted reverse proxy and secure deployment configuration.

## API endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/admin/records/:collection`
- `POST /api/admin/records/:collection`
- `PATCH /api/admin/records/:collection/:id`
- `DELETE /api/admin/records/:collection/:id`
- `GET /api/admin/settings`
- `PUT /api/admin/settings`
- `GET /api/admin/audit`
- `GET /api/admin/analytics?period=7%20days`
- `GET /api/admin/notifications/status`
- `POST /api/admin/notifications/:id/send` (requires `{ "confirm": true }`; live sends are disabled by default)
- `GET /api/admin/notifications/:id/deliveries`
- `GET /api/health`
- `GET /api/public/articles` (published article fields only; no admin session required)

All `/api/admin/*` routes require a valid admin session. Supported record collections are `users`, `reporters`, `kyc`, `submissions`, `articles`, `alerts`, `categories`, `locations`, and `notifications`.

## Checks

```sh
npm run lint
npm run test:api
npm run build
```
