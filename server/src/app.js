import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createTeacherRouter } from './routes/teacherRoutes.js';
import { createClassRouter } from './routes/classRoutes.js';
import { requestId } from './middleware/requestId.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { HTTP_STATUS } from './utils/httpStatus.js';

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 100;
const MAX_BODY_SIZE = '10kb';

// Building the app in a function (instead of a global) so tests can pass fake services in.
export function createApp({ teacherService, classService, corsOrigin }) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: corsOrigin, methods: ['GET', 'POST'] }));
  app.use(requestId);
  app.use(
    rateLimit({
      windowMs: RATE_LIMIT_WINDOW_MS,
      limit: RATE_LIMIT_MAX_REQUESTS,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Too many requests, please slow down' },
      statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
    }),
  );
  app.use(express.json({ limit: MAX_BODY_SIZE }));

  app.get('/api/health', (req, res) => res.status(HTTP_STATUS.OK).json({ status: 'ok' }));
  app.use('/api/teachers', createTeacherRouter(teacherService));
  app.use('/api/classes', createClassRouter(classService));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
