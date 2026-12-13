const { getPool, sql } = require('../config/db.js');
const { rethrowDuplicateAsConflict } = require('../utils/sqlErrors.js');
const { fetchAllByOffset } = require('../utils/fetchAllByOffset.js');

const DUPLICATE_MESSAGES = {
  UQ_Classes_formTeacherId: 'This teacher is already the form teacher of another class',
  UQ_Classes_level_name: 'A class with this name already exists in this level',
};

const classRepository = {
  async create({ level, name, formTeacherId }) {
    try {
      const pool = await getPool();
      const result = await pool
        .request()
        .input('level', sql.NVarChar(50), level)
        .input('name', sql.NVarChar(50), name)
        .input('formTeacherId', sql.Int, formTeacherId).query(`
          INSERT INTO dbo.Classes (level, name, formTeacherId)
          OUTPUT inserted.level, inserted.name
          VALUES (@level, @name, @formTeacherId)
        `);
      return result.recordset[0];
    } catch (error) {
      return rethrowDuplicateAsConflict(error, DUPLICATE_MESSAGES);
    }
  },

  async findAllWithFormTeacher() {
    try {
      const pool = await getPool();
      const rows = await fetchAllByOffset(async (offset, limit) => {
        const result = await pool
          .request()
          .input('offset', sql.Int, offset)
          .input('limit', sql.Int, limit).query(`
            SELECT c.level, c.name, t.name AS formTeacherName
            FROM dbo.Classes AS c
            INNER JOIN dbo.Teachers AS t ON t.id = c.formTeacherId
            ORDER BY c.level, c.name
            OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
          `);
        return result.recordset;
      });

      return rows.map((row) => ({
        level: row.level,
        name: row.name,
        formTeacher: { name: row.formTeacherName },
      }));
    } catch (error) {
      throw error;
    }
  },
};

module.exports = { classRepository };
