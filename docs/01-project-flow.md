# 01 - Project flow (start to end)

This doc walks through what happens from the moment someone opens the app until the data is sitting in SQL Server and comes back on screen.

## The big picture

```mermaid
flowchart LR
    A[Browser<br/>React app] -- "fetch /api/..." --> B[Express API]
    B --> C[Route]
    C --> D[Validator]
    D --> E[Controller]
    E --> F[Service]
    F --> G[Repository]
    G -- "parameterised SQL" --> H[(SQL Server)]
```

Each layer has one job:

| Layer      | Folder                      | Job                                                    |
| ---------- | --------------------------- | ------------------------------------------------------ |
| Route      | `server/src/routes`         | Map HTTP methods and paths to controller methods       |
| Validator  | `server/src/validators`     | Clean and check the request body                       |
| Controller | `server/src/controllers`    | Call services and send success/error HTTP responses    |
| Service    | `server/src/services`       | Business rules (e.g. "teacher must exist")             |
| Repository | `server/src/repositories`   | The only place with SQL                                |

If you want to change something, you almost always know which folder to open.

## 1. Server startup

File: `server/src/index.js`

1. `config/env.js` reads `server/.env.dev` (or `.env.<NODE_ENV>`) and **crashes immediately** if a DB variable is missing (better than failing on the first request).
2. Repositories are created; services receive repositories; controllers receive services; `createApp` receives controllers. This dependency chain is explicit, has no hidden globals, and tests can swap in fakes.
3. We connect to SQL Server once (`getPool()`), then start listening on the port.
4. On `Ctrl+C` we stop accepting requests and close the DB pool properly.

## 2. Every request goes through the same middleware

File: `server/src/app.js`

1. `helmet` adds security headers.
2. `cors` only allows the frontend origin from `CORS_ORIGIN`.
3. `requestId` gives the request a UUID (returned in the `X-Request-Id` header, also in the server log if something fails).
4. `rateLimit` allows 100 requests per minute per IP.
5. `express.json` parses the body (max 10kb).
6. The routes run.
7. Not matched -> `notFoundHandler` (404). Any error -> `errorHandler`.

## 3. Example: registering a teacher

```mermaid
sequenceDiagram
    participant U as Admin
    participant P as AddTeacherPage
    participant API as POST /api/teachers
    participant DB as SQL Server
    U->>P: fills form, clicks Register
    P->>P: validateTeacherForm (quick feedback)
    P->>API: fetch POST { name, subject, email, contactNumber }
    API->>API: parseTeacherInput (trim, lowercase email, checks)
    API->>DB: INSERT ... OUTPUT inserted.*
    DB-->>API: new row
    API-->>P: 201 { data: teacher }
    P->>U: goes to Teachers list with success message
```

Step by step:

1. **Browser validation** (`client/src/utils/validators.js`) shows errors under the fields. This is just for UX.
2. `useForm` calls `createTeacher()` in `client/src/api/teacherApi.js`, which uses `request()` in `httpClient.js`.
3. **Server validation** (`teacherValidator.js`) runs again, because we never trust the browser. Bad input -> `400 { "error": "email must be a valid email address" }`.
4. `teacherService.registerTeacher` -> `teacherRepository.create` runs an `INSERT` with parameters.
5. If the email already exists, SQL Server throws a duplicate key error. `rethrowDuplicateAsConflict` turns it into `409 { "error": "A teacher with this email already exists" }`.
6. Success -> `201 { "data": { ... } }`. The page navigates to `/teachers` (with a success message) and the list refetches.

## 4. Example: adding a class

1. `AddClassPage` loads teachers with `GET /api/teachers` to fill the "Form teacher" dropdown. If there are none, it tells the admin to register a teacher first.
2. On submit it sends `{ level, name, teacherEmail }`.
3. `classService.createClass`:
   - looks up the teacher by email -> not found = `404`
   - inserts the class with the teacher's `id`
   - if that teacher already has a class -> DB unique constraint fires -> `409`
4. Response is `{ level, name, formTeacher: { name } }`, same shape as the list.

## 5. Showing lists

`TeacherListPage` and `ClassListPage` use the `useFetch` hook:

- shows a **Loader** while waiting
- shows an **error + "Try again"** button if the call failed
- shows the **DataTable** when data arrives (or an empty message)

The request is cancelled (`AbortController`) if the user leaves the page before it finishes.

## 6. Error format

Everything that goes wrong on the API comes back as:

```json
{ "error": "Some meaningful error message" }
```

| Status | When                                                         |
| ------ | ------------------------------------------------------------ |
| 400    | Validation failed or broken JSON                             |
| 404    | Teacher email not found / unknown route                      |
| 409    | Duplicate email, class name used in level, teacher already form teacher |
| 413    | Body bigger than 10kb                                        |
| 429    | Too many requests                                            |
| 500    | Unexpected bug (details only in server log, never to client) |
