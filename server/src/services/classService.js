import { AppError } from '../utils/AppError.js';
import { HTTP_STATUS } from '../utils/httpStatus.js';

export function createClassService({ classRepository, teacherRepository }) {
  return {
    async createClass({ level, name, teacherEmail }) {
      const teacher = await teacherRepository.findByEmail(teacherEmail);
      if (!teacher) {
        throw new AppError(HTTP_STATUS.NOT_FOUND, `No teacher found with email ${teacherEmail}`);
      }

      // "one teacher = one class" is enforced by a unique constraint in the DB,
      // the repository turns that error into a 409 for us.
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
    },

    listClasses() {
      return classRepository.findAllWithFormTeacher();
    },
  };
}
