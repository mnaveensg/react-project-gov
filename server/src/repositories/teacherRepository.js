import { getPool, sql } from '../config/db.js';
import { rethrowDuplicateAsConflict } from '../utils/sqlErrors.js';

const DUPLICATE_MESSAGES = {
  UQ_Teachers_email: 'A teacher with this email already exists',
};

// Every query uses .input() parameters, never string concatenation, so no SQL injection.
export const teacherRepository = {
  async create({ name, subject, email, contactNumber }) {
    const pool = await getPool();
    try {
      const result = await pool
        .request()
        .input('name', sql.NVarChar(100), name)
        .input('subject', sql.NVarChar(100), subject)
        .input('email', sql.NVarChar(255), email)
        .input('contactNumber', sql.NVarChar(20), contactNumber).query(`
          INSERT INTO dbo.Teachers (name, subject, email, contactNumber)
          OUTPUT inserted.name, inserted.subject, inserted.email, inserted.contactNumber
          VALUES (@name, @subject, @email, @contactNumber)
        `);
      return result.recordset[0];
    } catch (error) {
      return rethrowDuplicateAsConflict(error, DUPLICATE_MESSAGES);
    }
  },

  async findAll() {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT name, subject, email, contactNumber
      FROM dbo.Teachers
      ORDER BY id
    `);
    return result.recordset;
  },

  async findByEmail(email) {
    const pool = await getPool();
    const result = await pool.request().input('email', sql.NVarChar(255), email).query(`
        SELECT id, name, subject, email, contactNumber
        FROM dbo.Teachers
        WHERE email = @email
      `);
    return result.recordset[0] ?? null;
  },
};
