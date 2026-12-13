-- Run this once on your SQL Server instance (SSMS / Azure Data Studio / sqlcmd).
-- It's safe to re-run, everything is wrapped in IF NOT EXISTS checks.

IF DB_ID('SchoolAdmin') IS NULL
    CREATE DATABASE SchoolAdmin;
GO

USE SchoolAdmin;
GO

IF OBJECT_ID('dbo.Teachers', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Teachers (
        id            INT IDENTITY(1,1) NOT NULL,
        name          NVARCHAR(100)     NOT NULL,
        subject       NVARCHAR(100)     NOT NULL,
        email         NVARCHAR(255)     NOT NULL,
        contactNumber NVARCHAR(20)      NOT NULL,
        createdAt     DATETIME2         NOT NULL CONSTRAINT DF_Teachers_createdAt DEFAULT SYSUTCDATETIME(),

        CONSTRAINT PK_Teachers PRIMARY KEY (id),
        -- email is how we identify a teacher from the API, so it has to be unique
        CONSTRAINT UQ_Teachers_email UNIQUE (email)
    );
END
GO

IF OBJECT_ID('dbo.Classes', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Classes (
        id            INT IDENTITY(1,1) NOT NULL,
        level         NVARCHAR(50)      NOT NULL,
        name          NVARCHAR(50)      NOT NULL,
        formTeacherId INT               NOT NULL,
        createdAt     DATETIME2         NOT NULL CONSTRAINT DF_Classes_createdAt DEFAULT SYSUTCDATETIME(),

        CONSTRAINT PK_Classes PRIMARY KEY (id),
        CONSTRAINT FK_Classes_Teachers FOREIGN KEY (formTeacherId) REFERENCES dbo.Teachers (id),
        -- business rule: one teacher can be form teacher of ONE class only.
        -- Doing it at DB level so two parallel requests can't sneak past a code check.
        CONSTRAINT UQ_Classes_formTeacherId UNIQUE (formTeacherId),
        -- same class name shouldn't repeat inside a level
        CONSTRAINT UQ_Classes_level_name UNIQUE (level, name)
    );
END
GO

-- The unique constraints above already create indexes on email, formTeacherId and (level, name),
-- but they don't cover every column the API reads. These add the missing columns so SQL Server
-- can answer the queries straight from the index instead of doing an extra lookup per row.

-- Speeds up findByEmail (login/lookup) without a key lookup back to the clustered index.
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Teachers_email_covering' AND object_id = OBJECT_ID('dbo.Teachers'))
BEGIN
    CREATE NONCLUSTERED INDEX IX_Teachers_email_covering
        ON dbo.Teachers (email) INCLUDE (name, subject, contactNumber);
END
GO

-- Speeds up the class list query (ORDER BY level, name joined to Teachers on formTeacherId).
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Classes_level_name_formTeacherId' AND object_id = OBJECT_ID('dbo.Classes'))
BEGIN
    CREATE NONCLUSTERED INDEX IX_Classes_level_name_formTeacherId
        ON dbo.Classes (level, name) INCLUDE (formTeacherId);
END
GO
