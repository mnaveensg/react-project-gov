// Business logic lives here. The repository is passed in so we can fake it in unit tests.
function createTeacherService({ teacherRepository }) {
  return {
    async registerTeacher(teacher) {
      try {
        return await teacherRepository.create(teacher);
      } catch (error) {
        throw error;
      }
    },

    async listTeachers() {
      try {
        return await teacherRepository.findAll();
      } catch (error) {
        throw error;
      }
    },
  };
}

module.exports = { createTeacherService };
