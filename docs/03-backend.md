# 03 - Backend

Express 5 on Node 20+. Server modules use CommonJS (`require` / `module.exports`).

## Files

```text
server/
├── src/
│   ├── index.js                  start-up: wiring, DB connect, listen, graceful shutdown
│   ├── app.js                    createApp(): middleware + routes
│   ├── config/
│   │   ├── env.js                reads .env.dev and validates once
│   │   └── db.js                 shared MSSQL connection pool
│   ├── routes/                   index.js, teacherRoutes.js, classRoutes.js
│   ├── controllers/              teacherController.js, classController.js
│   ├── validators/               fieldReaders.js (shared), teacherValidator.js, classValidator.js
│   ├── services/                 teacherService.js, classService.js
│   ├── repositories/             teacherRepository.js, classRepository.js (all SQL)
│   ├── middleware/               requestId.js, errorHandler.js
│   └── utils/                    AppError.js, httpStatus.js, sqlErrors.js
└── tests/                        node:test files
```

## How a request travels

`main route` -> `sub route` -> `controller` -> `validator` -> `service` -> `repository` -> `SQL Server` -> `controller response`

- **Main route** (`routes/index.js`) mounts `/api/teachers` and `/api/classes`.
- **Subroute** maps an HTTP method and path to one controller function.
- **Controller** handles the HTTP input/output and calls the service through a validator where needed.
- **Validator** returns clean values (trimmed, email lowercased) or throws a 400 listing all problems.
- **Service** contains business rules. `createClass` checks the teacher exists (404) before inserting.
- **Repository** is the only place that knows SQL.
- **asyncHandler** forwards promise or thrown errors to `errorHandler`.

## Dependency injection

`createTeacherService({ teacherRepository })`, `createTeacherController({ teacherService })`, and `createApp({ teacherController, classController })` receive dependencies as arguments instead of using globals. `index.js` wires repositories -> services -> controllers -> app. Tests pass fake services or controllers and do not need a database.

## Error handling

All HTTP errors use the shared JSON shape:

```json
{ "error": "message" }
```

`utils/response.js` supplies standard default messages for 400, 401, 403, 404, 409, 413, 429 and 500. A specific safe message passed by `AppError` overrides the default. Unknown errors are logged with the request id on the server and return the generic 500 message; database details, stack traces and passwords never leave the server.

- Broken JSON: 400
- Body too large: 413
- Unknown route: 404
- Duplicate/conflict: 409
- Unexpected server/database error: 500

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
2. Parameterized query in a repository
3. Business rule in a service
4. Request validation in a validator
5. HTTP input/output in a controller
6. Method and path in a subroute
7. Mount/register the subroute in `routes/index.js` and `app.js`
8. Add unit/API tests in `server/tests`

## Tests

`cd server && npm test` runs 20 tests:

- `validators.test.js` - input cleaning and error messages
- `classService.test.js` - teacher lookup, 404, duplicate -> 409 mapping
- `api.test.js` - real HTTP calls against the Express app with fake services and controllers (status codes, shared `{ error }` format, no leaking of 500 details, security headers)
