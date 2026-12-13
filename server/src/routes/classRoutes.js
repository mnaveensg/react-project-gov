const { Router } = require('express');
const { asyncHandler } = require('../middleware/asyncHandler.js');

function createClassRouter(classController) {
  const router = Router();

  // POST /api/classes
  router.post('/', asyncHandler(classController.createClass));

  // GET /api/classes
  router.get('/', asyncHandler(classController.getClasses));

  return router;
}

module.exports = { createClassRouter };
