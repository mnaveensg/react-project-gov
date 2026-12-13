const { parseTeacherInput } = require('../validators/teacherValidator.js');
const { HTTP_STATUS } = require('../utils/httpStatus.js');

function createTeacherController({ teacherService }) {
  async function createTeacher(req, res) {
    try {
      const teacherInput = parseTeacherInput(req.body);
      const teacher = await teacherService.registerTeacher(teacherInput);
      return res.status(HTTP_STATUS.CREATED).json({ data: teacher });
    } catch (error) {
      throw error;
    }
  }

  async function getTeachers(req, res) {
    try {
      const teachers = await teacherService.listTeachers();
      return res.status(HTTP_STATUS.OK).json({ data: teachers });
    } catch (error) {
      throw error;
    }
  }

  return { createTeacher, getTeachers };
}

module.exports = { createTeacherController };
