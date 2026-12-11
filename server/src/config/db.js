import sql from 'mssql';
import { env } from './env.js';

const POOL_MAX_CONNECTIONS = 10;
const CONNECTION_TIMEOUT_MS = 15000;
const REQUEST_TIMEOUT_MS = 15000;

let poolPromise;

// One shared pool for the whole app. Creating a connection per request is slow
// and will exhaust SQL Server connections pretty quickly.
export function getPool() {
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
        // reset so the next call can retry instead of reusing a rejected promise
        poolPromise = undefined;
        throw error;
      });
  }
  return poolPromise;
}

export async function closePool() {
  if (!poolPromise) return;
  const pool = await poolPromise;
  poolPromise = undefined;
  await pool.close();
}

export { sql };
