const { AppError } = require('../utils/AppError.js');
const { HTTP_STATUS } = require('../utils/httpStatus.js');

function createClassService({ classRepository, teacherRepository }) {
  return {
    async createClass({ level, name, teacherEmail }) {
      try {
        const teacher = await teacherRepository.findByEmail(teacherEmail);
        if (!teacher) {
          throw new AppError(HTTP_STATUS.NOT_FOUND, `No teacher found with email ${teacherEmail}`);
        }

        const createdClass = await classRepository.create({
          level,
          name,
          formTeacherId: teacher.id,
        });

        return {
          level: createdClass.level,
          name: createdClass.name,
          formTeacher: { name: teacher.name },
        };
      } catch (error) {
        throw error;
      }
    },

    async listClasses() {
      try {
        return await classRepository.findAllWithFormTeacher();
      } catch (error) {
        throw error;
      }
    },
  };
}

module.exports = { createClassService };
