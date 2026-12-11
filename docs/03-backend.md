# 03 - Backend

Express 5 on Node 20+, ES modules (`import`/`export`).

## Files

```text
server/
├── src/
│   ├── index.js                  start-up: wiring, DB connect, listen, graceful shutdown
│   ├── app.js                    createApp(): middleware + routes
│   ├── config/
│   │   ├── env.js                reads .env.dev and validates once
│   │   └── db.js                 shared MSSQL connection pool
│   ├── routes/                   teacherRoutes.js, classRoutes.js
│   ├── validators/               fieldReaders.js (shared), teacherValidator.js, classValidator.js
│   ├── services/                 teacherService.js, classService.js
│   ├── repositories/             teacherRepository.js, classRepository.js (all SQL)
│   ├── middleware/               requestId.js, errorHandler.js
│   └── utils/                    AppError.js, httpStatus.js, sqlErrors.js
└── tests/                        node:test files
```

## How a request travels

`route` -> `validator` -> `service` -> `repository` -> SQL Server

- **Route** stays tiny: 3 or 4 lines per endpoint.
- **Validator** returns clean values (trimmed, email lowercased) or throws a 400 listing **all** the problems at once, e.g. `name is required, email must be a valid email address`.
- **Service** has the business rules. `createClass` checks the teacher exists (404) before inserting.
- **Repository** is the only place that knows SQL.

## Dependency injection (why `createApp({ ... })`)

`createTeacherService({ teacherRepository })` and `createApp({ teacherService, classService })` take their dependencies as arguments instead of importing them. `index.js` is the one place that wires real things together. In tests we pass fakes, so tests run in milliseconds with no database.

## Error handling

- Expected problems: `throw new AppError(statusCode, message)`. The message is safe to show to the client.
- Anything else is a bug: logged with the request id on the server, client gets a generic 500. DB messages, stack traces and passwords never leave the server.
- Broken JSON and too-big bodies are mapped in `errorHandler.js` (400 / 413).
- Express 5 forwards errors from `async` handlers automatically, so no `try/catch` in the routes.

## Config

All settings come from `server/.env.dev` (copy it from `.env.dev`). The file loaded is `.env.<NODE_ENV>`, and `dev` is used when `NODE_ENV` isn't set, so `NODE_ENV=production` loads `.env.production`. If the file doesn't exist, real environment variables are used.



| Variable                 | Meaning                                       |
| ------------------------ | --------------------------------------------- |
| `PORT`                   | API port (default 4000)                       |
| `CORS_ORIGIN`            | Allowed frontend origin                       |
| `DB_SERVER` / `DB_PORT`  | SQL Server host and port                      |
| `DB_NAME`                | Database name (`SchoolAdmin`)                 |
| `DB_USER` / `DB_PASSWORD`| DB credentials                                |
| `DB_ENCRYPT`             | `true` by default                             |
| `DB_TRUST_SERVER_CERT`   | `true` only for local self-signed certs       |

`.env.*` files are in `.gitignore` (only `.env.dev` is committed), never commit real passwords.

## Adding a new endpoint (checklist)

1. Table/constraint in `database/schema.sql`
2. Query in a repository
3. Rule in a service
4. Validator for the body
5. Route + register it in `app.js`
6. Test in `server/tests`

## Tests

`cd server && npm test` runs 20 tests:

- `validators.test.js` - input cleaning and error messages
- `classService.test.js` - teacher lookup, 404, duplicate -> 409 mapping
- `api.test.js` - real HTTP calls against the Express app with fake services (status codes, `{ error }` format, no leaking of 500 details, security headers)
