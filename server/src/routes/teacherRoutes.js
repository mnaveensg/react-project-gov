const { Router } = require('express');
const { asyncHandler } = require('../middleware/asyncHandler.js');

function createTeacherRouter(teacherController) {
  const router = Router();

  // POST /api/teachers
  router.post(
    '/',
    asyncHandler(teacherController.createTeacher)
  );

  // GET /api/teachers
  router.get(
    '/',
    asyncHandler(teacherController.getTeachers)
  );

  return router;
}

module.exports = { createTeacherRouter };
