const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { createTeacherRouter } = require('./routes/teacherRoutes.js');
const { createClassRouter } = require('./routes/classRoutes.js');
const { createApiRouter } = require('./routes/index.js');
const { requestId } = require('./middleware/requestId.js');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler.js');
const { HTTP_STATUS } = require('./utils/httpStatus.js');
const { sendError } = require('./utils/response.js');

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 100;
const MAX_BODY_SIZE = '10kb';

function createApp({ teacherController, classController, corsOrigin }) {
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

  app.get('/api/health', (req, res) => {
    try {
      res.status(HTTP_STATUS.OK).json({ status: 'ok' });
    } catch (error) {
      return sendError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }
  });

  const apiRouter = createApiRouter({
    teacherRouter: createTeacherRouter(teacherController),
    classRouter: createClassRouter(classController),
  });
  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
