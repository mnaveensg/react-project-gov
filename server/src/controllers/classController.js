const { parseClassInput } = require('../validators/classValidator.js');
const { HTTP_STATUS } = require('../utils/httpStatus.js');

function createClassController({ classService }) {
  async function createClass(req, res) {
    try {
      const classInput = parseClassInput(req.body);
      const createdClass = await classService.createClass(classInput);
      return res.status(HTTP_STATUS.CREATED).json({ data: createdClass });
    } catch (error) {
      throw error;
    }
  }

  async function getClasses(req, res) {
    try {
      const classes = await classService.listClasses();
      return res.status(HTTP_STATUS.OK).json({ data: classes });
    } catch (error) {
      throw error;
    }
  }

  return { createClass, getClasses };
}

module.exports = { createClassController };
