import { env } from './config/env.js';
import { closePool, getPool } from './config/db.js';
import { createApp } from './app.js';
import { teacherRepository } from './repositories/teacherRepository.js';
import { classRepository } from './repositories/classRepository.js';
import { createTeacherService } from './services/teacherService.js';
import { createClassService } from './services/classService.js';

// Wiring everything together in one place: repositories -> services -> app.
const teacherService = createTeacherService({ teacherRepository });
const classService = createClassService({ classRepository, teacherRepository });
const app = createApp({ teacherService, classService, corsOrigin: env.corsOrigin });

// Connect to the DB before we accept traffic, so a wrong password fails right here.
try {
  await getPool();
} catch (error) {
  console.error(`Could not connect to MSSQL (${env.db.server}:${env.db.port}/${env.db.database}): ${error.message}`);
  console.error('Check the DB_* values in your .env file and that SQL Server is running.');
  process.exit(1);
}
console.log('Connected to MSSQL');

const server = app.listen(env.port, () => {
  console.log(`API running on http://localhost:${env.port}`);
});

async function shutdown(signal) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
