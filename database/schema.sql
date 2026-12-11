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
