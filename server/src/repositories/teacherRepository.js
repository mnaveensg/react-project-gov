const { getPool, sql } = require('../config/db.js');
const { rethrowDuplicateAsConflict } = require('../utils/sqlErrors.js');
const { fetchAllByOffset } = require('../utils/fetchAllByOffset.js');

const DUPLICATE_MESSAGES = {
  UQ_Teachers_email: 'A teacher with this email already exists',
};

const teacherRepository = {
  async create({ name, subject, email, contactNumber }) {
    try {
      const pool = await getPool();
      const result = await pool.request()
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
    try {
      const pool = await getPool();
      return await fetchAllByOffset(async (offset, limit) => {
        const result = await pool
          .request()
          .input('offset', sql.Int, offset)
          .input('limit', sql.Int, limit).query(`
            SELECT name, subject, email, contactNumber
            FROM dbo.Teachers
            ORDER BY id
            OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
          `);
        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  },

  async findByEmail(email) {
    try {
      const pool = await getPool();
      const result = await pool.request().input('email', sql.NVarChar(255), email).query(`
        SELECT id, name, subject, email, contactNumber
        FROM dbo.Teachers
        WHERE email = @email
      `);
      return result.recordset[0] ?? null;
    } catch (error) {
      throw error;
    }
  },
};

module.exports = { teacherRepository };
