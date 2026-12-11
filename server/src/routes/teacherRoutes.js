import { Router } from 'express';
import { parseTeacherInput } from '../validators/teacherValidator.js';
import { HTTP_STATUS } from '../utils/httpStatus.js';

export function createTeacherRouter(teacherService) {
  const router = Router();

  // POST /api/teachers
  router.post('/', async (req, res) => {
    const teacherInput = parseTeacherInput(req.body);
    const teacher = await teacherService.registerTeacher(teacherInput);
    res.status(HTTP_STATUS.CREATED).json({ data: teacher });
  });

  // GET /api/teachers
  router.get('/', async (req, res) => {
    const teachers = await teacherService.listTeachers();
    res.status(HTTP_STATUS.OK).json({ data: teachers });
  });

  return router;
}
