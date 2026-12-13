const dotenv = require('dotenv');

// Loads .env.<NODE_ENV>, so locally it's server/.env.dev and on a server NODE_ENV=production -> .env.production.
// If the file doesn't exist (e.g. real env vars are set by the host) dotenv just skips it.
dotenv.config({ path: `.env.${process.env.NODE_ENV ?? 'dev'}`, quiet: true });

const REQUIRED_VARS = ['DB_SERVER', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

function loadEnv() {
  try {
    const missingVars = REQUIRED_VARS.filter((key) => !process.env[key]);
    if (missingVars.length > 0) {
      throw new Error(`Missing required env variables: ${missingVars.join(', ')}. Check server/.env`);
    }

    const port = Number(process.env.PORT ?? 4000);
    const dbPort = Number(process.env.DB_PORT ?? 1433);
    if (!Number.isInteger(port) || !Number.isInteger(dbPort)) {
      throw new Error('PORT and DB_PORT must be numbers');
    }

    return {
      port,
      corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
      db: {
        server: process.env.DB_SERVER,
        port: dbPort,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        encrypt: process.env.DB_ENCRYPT !== 'false',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERT === 'true',
      },
    };
  } catch (error) {
    throw error;
  }
}

const env = loadEnv();
module.exports = { env };
