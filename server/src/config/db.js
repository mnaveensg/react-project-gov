const sql = require('mssql');
const { env } = require('./env.js');

const POOL_MAX_CONNECTIONS = 10;
const CONNECTION_TIMEOUT_MS = 15000;
const REQUEST_TIMEOUT_MS = 15000;

let poolPromise;

// One shared pool for the whole app. Creating a connection per request is slow
// and will exhaust SQL Server connections pretty quickly.
function getPool() {
  try {
    if (!poolPromise) {
      poolPromise = new sql.ConnectionPool({
        ...env.db,
        connectionTimeout: CONNECTION_TIMEOUT_MS,
        requestTimeout: REQUEST_TIMEOUT_MS,
        pool: { max: POOL_MAX_CONNECTIONS },
        options: {
          encrypt: env.db.encrypt,
          trustServerCertificate: env.db.trustServerCertificate,
        },
      })
        .connect()
        .catch((error) => {
          poolPromise = undefined;
          throw error;
        });
    }
    return poolPromise;
  } catch (error) {
    throw error;
  }
}

async function closePool() {
  try {
    if (!poolPromise) return;
    const pool = await poolPromise;
    poolPromise = undefined;
    await pool.close();
  } catch (error) {
    throw error;
  }
}

module.exports = { getPool, closePool, sql };
