import { Router } from 'express';
import { parseClassInput } from '../validators/classValidator.js';
import { HTTP_STATUS } from '../utils/httpStatus.js';

export function createClassRouter(classService) {
  const router = Router();

  // POST /api/classes
  router.post('/', async (req, res) => {
    const classInput = parseClassInput(req.body);
    const createdClass = await classService.createClass(classInput);
    res.status(HTTP_STATUS.CREATED).json({ data: createdClass });
  });

  // GET /api/classes
  router.get('/', async (req, res) => {
    const classes = await classService.listClasses();
    res.status(HTTP_STATUS.OK).json({ data: classes });
  });

  return router;
}
