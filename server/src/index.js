const { env } = require('./config/env.js');
const { closePool, getPool } = require('./config/db.js');
const { createApp } = require('./app.js');
const { teacherRepository } = require('./repositories/teacherRepository.js');
const { classRepository } = require('./repositories/classRepository.js');
const { createTeacherService } = require('./services/teacherService.js');
const { createClassService } = require('./services/classService.js');
const { createTeacherController } = require('./controllers/teacherController.js');
const { createClassController } = require('./controllers/classController.js');

async function start() {
  try {
    const teacherService = createTeacherService({ teacherRepository });
    const classService = createClassService({ classRepository, teacherRepository });
    const teacherController = createTeacherController({ teacherService });
    const classController = createClassController({ classService });
    const app = createApp({ teacherController, classController, corsOrigin: env.corsOrigin });

    await getPool();
    console.log('Connected to MSSQL');

    const server = app.listen(env.port, () => {
      console.log(`API running on http://localhost:${env.port}`);
    });

    async function shutdown(signal) {
      try {
        console.log(`${signal} received, shutting down`);
        await new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
        await closePool();
        process.exit(0);
      } catch (error) {
        console.error(`Shutdown failed: ${error.message}`);
        process.exit(1);
      }
    }

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error(`Could not connect to MSSQL (${env.db.server}:${env.db.port}/${env.db.database}): ${error.message}`);
    process.exit(1);
  }
}

start();
