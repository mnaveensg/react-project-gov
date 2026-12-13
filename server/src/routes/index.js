const { Router } = require('express');

function createApiRouter({ teacherRouter, classRouter }) {
  const router = Router();
  router.use('/teachers', teacherRouter);
  router.use('/classes', classRouter);
  return router;
}

module.exports = { createApiRouter };
