# School Admin

Small admin app to keep track of **teachers** and **classes** (with a form teacher for each class).

- **Frontend:** React 19 + Vite (plain CSS, no UI library)
- **Backend:** Node.js + Express 5
- **Database:** Microsoft SQL Server (`mssql` package)
- **Language:** JavaScript on both sides

## Folder structure

```text
react-project/
├── client/      React app (pages, reusable components, hooks, API calls, lazy routes)
├── server/      Express API (main route -> subroutes -> controllers -> services -> repositories)
├── database/    schema.sql (tables + constraints)
└── docs/        Step by step explanation of how everything works
```

## Run it locally

You need **Node 20+** and a **SQL Server** instance (local, Docker or Azure SQL all work).

### 1. Create the database

Run [database/schema.sql](database/schema.sql) in SSMS / Azure Data Studio, or with sqlcmd:

```bash
sqlcmd -S localhost -U sa -P "<your-password>" -C -i database/schema.sql
```

It creates a `SchoolAdmin` database with `Teachers` and `Classes` tables. Safe to run more than once.

### 2. Start the API

```bash
cd server
npm install
cp .env.dev .env.dev     # then open .env.dev and put your DB details
npm run dev
```

On Windows PowerShell use `copy .env.dev .env.dev`. The server reads `.env.<NODE_ENV>` and falls back to `.env.dev` when `NODE_ENV` isn't set.
You should see `Connected to MSSQL` and `API running on http://localhost:4000`.

> Local SQL Server with a self-signed certificate? Set `DB_TRUST_SERVER_CERT=true` in `.env.dev`.
> Don't do that in production.

### 3. Start the web app

```bash
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. The Vite dev server forwards `/api` calls to port 4000, so no CORS setup is needed while developing.

``` Update the DB Props in env.dev```

### Run the tests

```bash
cd server && npm test     # node:test, no database needed (services are faked)
cd client && npm test     # vitest, form validation rules
```

## API at a glance

| Method | Endpoint       | Success | What it does                              |
| ------ | -------------- | ------- | ----------------------------------------- |
| POST   | `/api/teachers` | 201     | Register a teacher                        |
| GET    | `/api/teachers` | 200     | List teachers                             |
| POST   | `/api/classes`  | 201     | Add a class with a form teacher           |
| GET    | `/api/classes`  | 200     | List classes with their form teacher name |
| GET    | `/api/health`   | 200     | Simple "is the server up" check           |

Errors always look like `{ "error": "message" }` with a proper status code (400, 404, 409, 413, 429, 500).

Full request/response examples are in [docs/05-postman-guide.md](docs/05-postman-guide.md).

## Assumptions

- No login / access control (as per the assignment).
- **Email is the unique identifier of a teacher.** Two teachers can't share an email (409 if they try). Emails are stored lowercase.
- A teacher can be the form teacher of **only one class**, and the same class name can't be repeated inside a level. Both rules are enforced by unique constraints in the database, so they hold even if two requests arrive at the same time.
- `POST /api/classes` with a `teacherEmail` that doesn't exist returns **404**.
- Contact number: 8 to 15 digits with an optional leading `+` (so `68129414` and `+6568129414` are fine).
- The UI follows the Figma screens: subject (9 values) and class level (Primary 1 to 6) are dropdowns in the UI, but the API accepts any text for them since the spec doesn't restrict it. Class name is free text.
- The form teacher dropdown shows teacher names only (as in the design), so two teachers with the exact same name look identical there.
- Create endpoints return the created record in `{ "data": { ... } }`, same shape as the list endpoints.
- The list endpoints return everything (no pagination), because the spec asks for the full list. See "Suggestions" below.

## Suggestions on the API design

- Add `?page=&limit=` to both GET endpoints before the data gets big. `ORDER BY id OFFSET ... FETCH NEXT ...` works well on SQL Server. Right now every list is unbounded.
- Version the API (`/api/v1/...`) once other systems start consuming it.
- Use teacher `id` in URLs (`/api/teachers/:id`) when update/delete endpoints are added, since emails can change.
- Add `Idempotency-Key` support for the POST endpoints if clients start retrying aggressively. Today the DB unique constraints already stop duplicates.

## Docs

| File                                                       | What's inside                                  |
| ---------------------------------------------------------- | ---------------------------------------------- |
| [docs/01-project-flow.md](docs/01-project-flow.md)         | Whole flow from button click to DB and back    |
| [docs/02-database.md](docs/02-database.md)                 | Tables, constraints and why they exist         |
| [docs/03-backend.md](docs/03-backend.md)                   | Backend layers, files and error handling       |
| [docs/04-frontend.md](docs/04-frontend.md)                 | Pages, reusable components, hooks, responsive  |
| [docs/05-postman-guide.md](docs/05-postman-guide.md)       | How to hit the APIs from Postman               |
| [docs/06-security.md](docs/06-security.md)                 | What we did for security and what's left       |
