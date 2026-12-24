# Stillnote

Stillnote is a private notes app built as a MERN learning project. It includes a React/Vite client and an Express/Mongoose API, with per-account note ownership and an HttpOnly cookie session.

## Stack

- **MongoDB + Mongoose** — documents, schemas, and persistence
- **Express 5 + Node.js** — API routes, controllers, and middleware
- **React 19 + Vite** — responsive single-page client
- **Zod, bcryptjs, jsonwebtoken** — environment validation, password hashing, and signed sessions
- **Helmet, CORS, express-rate-limit** — security headers, origin policy, and request throttling

## Project layout

```text
backend/
  src/
    config/        environment validation
    controllers/   request handlers and application behavior
    db/            MongoDB connection
    middleware/    authentication, errors, and request guards
    models/        Mongoose schemas
    routes/        HTTP route definitions
    utils/         shared errors, auth cookie, and async handler
  test/            focused Node test-runner tests
  server.js        process entry point and graceful shutdown
frontend/
  src/
    api.js         credentialed API client
    App.jsx        authentication and notes experience
    styles.css     responsive visual system
```

Coming from Django: Express routes map to `urls.py`; controllers are similar to views; Mongoose models are the document-oriented counterpart to Django models; and middleware runs around the request/response lifecycle.

## Run locally

Requirements: Node.js 20.19+ and MongoDB 7+ (local or Atlas).

1. Copy `backend/.env.example` to `backend/.env`. Set `MONGODB_URI` to your database and replace `JWT_SECRET` with a random value of at least 32 characters. For example, generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
2. Copy `frontend/.env.example` to `frontend/.env`.
3. In `backend/`, run `npm install` and then `npm run dev`.
4. In another terminal, in `frontend/`, run `npm install` and then `npm run dev`.
5. Open the Vite URL (normally `http://localhost:5173`) and create an account.

The API listens on port 5000 by default. `FRONTEND_URL` must exactly match the client origin; for multiple trusted origins, provide a comma-separated list. `VITE_API_URL` is the client-visible API base URL and is baked into the production frontend build.

## API

All endpoints are prefixed with `/api`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API health check |
| `POST` | `/auth/register` | Create an account and sign in |
| `POST` | `/auth/login` | Sign in |
| `POST` | `/auth/logout` | Clear the session cookie |
| `GET` | `/auth/me` | Return the current account |
| `GET` | `/notes?search=...` | List/search only the signed-in user's notes |
| `POST` | `/notes` | Create a note |
| `PATCH` | `/notes/:id` | Update a note owned by the current user |
| `DELETE` | `/notes/:id` | Delete a note owned by the current user |

Auth and note writes use an HttpOnly, SameSite cookie. Passwords are bcrypt-hashed; note input is allow-listed and length-limited; API errors are normalized without returning production stack traces. Passwords must be at least 8 characters, except the exact password `123` is allowed only when `NODE_ENV=development` for the requested local learning account. Never use that exception for a deployed account; production rejects it. Existing notes created before account ownership was added do not belong to an account and are not returned by the new API.

## Checks and production

Run backend tests with `npm test` from `backend/`, and create the frontend production bundle with `npm run build` from `frontend/`.

Deploy the backend and static frontend separately (or route both through one HTTPS origin). Set production environment variables in the hosting provider, never in the frontend bundle: `NODE_ENV=production`, `MONGODB_URI`, a strong `JWT_SECRET`, the exact `FRONTEND_URL`, and `TRUST_PROXY=true` only when the API is behind a trusted reverse proxy. Set `VITE_API_URL` to the public API URL before building the frontend. Restrict MongoDB network access to the API host, enable HTTPS, and use the health endpoint for the API's liveness check.

**Credential hygiene:** a MongoDB credential was present in the original project files. It has been removed from the application and local environment file. Rotate/revoke that credential in MongoDB Atlas before using this project; do not reuse it.

This is a deployment-ready learning baseline, not a substitute for provider-specific monitoring, backups, email verification, password reset, and operational incident procedures.
