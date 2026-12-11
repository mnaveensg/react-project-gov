# 02 - Database

SQL Server, script is in [database/schema.sql](../database/schema.sql).

```mermaid
erDiagram
    Teachers ||--o| Classes : "is form teacher of"
    Teachers {
        int id PK
        nvarchar name
        nvarchar subject
        nvarchar email UK
        nvarchar contactNumber
        datetime2 createdAt
    }
    Classes {
        int id PK
        nvarchar level
        nvarchar name
        int formTeacherId FK, UK
        datetime2 createdAt
    }
```

## Tables

### Teachers

| Column          | Type          | Notes                          |
| --------------- | ------------- | ------------------------------ |
| `id`            | INT IDENTITY  | Primary key                    |
| `name`          | NVARCHAR(100) |                                |
| `subject`       | NVARCHAR(100) |                                |
| `email`         | NVARCHAR(255) | **Unique** (`UQ_Teachers_email`) |
| `contactNumber` | NVARCHAR(20)  | String, not number, so leading zeros and `+` survive |
| `createdAt`     | DATETIME2     | UTC, set by the DB             |

### Classes

| Column          | Type         | Notes                                                    |
| --------------- | ------------ | -------------------------------------------------------- |
| `id`            | INT IDENTITY | Primary key                                              |
| `level`         | NVARCHAR(50) | e.g. "Primary 1"                                         |
| `name`          | NVARCHAR(50) | e.g. "Class 1A"                                          |
| `formTeacherId` | INT          | FK to `Teachers.id`, **unique** (`UQ_Classes_formTeacherId`) |
| `createdAt`     | DATETIME2    | UTC, set by the DB                                       |

Also `UQ_Classes_level_name` so the same class name can't be used twice in a level.

## Why the rules live in the DB

"A teacher can only be form teacher of one class" could be a code check (`SELECT` then `INSERT`), but two requests at the same time can both pass the check. A unique constraint can't be beaten by that race. The code just catches the error and returns a friendly 409.

The constraint names are used in `server/src/repositories/*` to pick the right message:

| Constraint                  | Message returned                                           |
| --------------------------- | ---------------------------------------------------------- |
| `UQ_Teachers_email`         | A teacher with this email already exists                   |
| `UQ_Classes_formTeacherId`  | This teacher is already the form teacher of another class  |
| `UQ_Classes_level_name`     | A class with this name already exists in this level        |

If you rename a constraint in SQL, rename it in the repository map too.

## Queries

- All queries use `.input(name, type, value)` parameters. No string concatenation, so no SQL injection.
- The classes list is one `INNER JOIN` query (not one query per class), so no N+1 problem.
- Lists are not paginated yet. Add `OFFSET/FETCH` when the data grows (see README suggestions).
