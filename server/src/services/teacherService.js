// Business logic lives here. The repository is passed in so we can fake it in unit tests.
export function createTeacherService({ teacherRepository }) {
  return {
    registerTeacher(teacher) {
      return teacherRepository.create(teacher);
    },

    listTeachers() {
      return teacherRepository.findAll();
    },
  };
}
