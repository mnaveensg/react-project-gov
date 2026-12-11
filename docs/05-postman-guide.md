# 05 - Postman guide

How to test the API from Postman. Make sure the server is running first (`cd server && npm run dev`).

Base url: `http://localhost:4000`

## Option A: import the collection (fastest)

1. Open Postman -> **Import**.
2. Pick [postman/school-admin.postman_collection.json](../postman/school-admin.postman_collection.json).
3. The collection has a variable `baseUrl` = `http://localhost:4000`. Change it (Collection -> Variables) if your port is different or you're testing a hosted API.
4. Run requests one by one, or use **Run collection** to run all in order. Each request has simple tests (status code checks) on the **Tests** tab.

> Run order matters: teachers first, then classes (a class needs an existing teacher).
> The collection uses a random email for the teacher on every run, so you can re-run it without hitting duplicate errors. The "duplicate" requests re-use that same email on purpose.

## Option B: create the requests manually

For every POST: **Body** -> **raw** -> **JSON**, and Postman adds `Content-Type: application/json` automatically.

### 1. Register a teacher

- **POST** `{{baseUrl}}/api/teachers`

```json
{
  "name": "Mary",
  "subject": "Mathematics",
  "email": "teachermary@gmail.com",
  "contactNumber": "68129414"
}
```

Expected: `201 Created`

```json
{
  "data": {
    "name": "Mary",
    "subject": "Mathematics",
    "email": "teachermary@gmail.com",
    "contactNumber": "68129414"
  }
}
```

### 2. List teachers

- **GET** `{{baseUrl}}/api/teachers`

Expected: `200 OK`

```json
{
  "data": [
    {
      "name": "Mary",
      "subject": "Mathematics",
      "email": "teachermary@gmail.com",
      "contactNumber": "68129414"
    }
  ]
}
```

### 3. Add a class with a form teacher

- **POST** `{{baseUrl}}/api/classes`

```json
{
  "level": "Primary 1",
  "name": "Class 1A",
  "teacherEmail": "teachermary@gmail.com"
}
```

Expected: `201 Created`

```json
{
  "data": {
    "level": "Primary 1",
    "name": "Class 1A",
    "formTeacher": { "name": "Mary" }
  }
}
```

### 4. List classes

- **GET** `{{baseUrl}}/api/classes`

Expected: `200 OK`

```json
{
  "data": [
    {
      "level": "Primary 1",
      "name": "Class 1A",
      "formTeacher": { "name": "Mary" }
    }
  ]
}
```

## Error cases to try

All errors have the shape `{ "error": "..." }`.

| Try this                                                      | Expected status | Example `error`                                              |
| ------------------------------------------------------------- | --------------- | ------------------------------------------------------------ |
| POST `/api/teachers` with `{}`                                | 400             | `name is required, subject is required, email is required, contactNumber is required` |
| POST `/api/teachers` with `"email": "not-an-email"`           | 400             | `email must be a valid email address`                        |
| POST `/api/teachers` with `"contactNumber": "abc"`            | 400             | `contactNumber must be 8 to 15 digits (optional leading +)`  |
| POST `/api/teachers` with broken JSON (`{ name: `)            | 400             | `Request body is not valid JSON`                             |
| POST `/api/teachers` same email twice                         | 409             | `A teacher with this email already exists`                   |
| POST `/api/classes` with an email that isn't registered       | 404             | `No teacher found with email nobody@gmail.com`               |
| POST `/api/classes` for a teacher who already has a class     | 409             | `This teacher is already the form teacher of another class`  |
| POST `/api/classes` same level + class name again (new teacher) | 409           | `A class with this name already exists in this level`        |
| GET `/api/unknown`                                            | 404             | `Route not found`                                            |

## Handy things

- Every response has an `X-Request-Id` header. If you get a 500, send that id to whoever looks at the server logs.
- The rate limit is 100 requests per minute per IP. If you run the collection in a loop and see `429`, wait a minute.
- `GET {{baseUrl}}/api/health` returns `{ "status": "ok" }` if you only want to know whether the server is up.
- Quick check from a terminal:

```bash
curl -i -X POST http://localhost:4000/api/teachers \
  -H "Content-Type: application/json" \
  -d '{"name":"Mary","subject":"Mathematics","email":"teachermary@gmail.com","contactNumber":"68129414"}'
```
