const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createClassService } = require('../src/services/classService.js');
const { AppError } = require('../src/utils/AppError.js');
const { rethrowDuplicateAsConflict } = require('../src/utils/sqlErrors.js');

const mary = { id: 7, name: 'Mary', email: 'teachermary@gmail.com' };

function buildService({ teacher = mary, createError } = {}) {
  const calls = [];
  const teacherRepository = { findByEmail: async () => teacher };
  const classRepository = {
    create: async (payload) => {
      calls.push(payload);
      if (createError) throw createError;
      return { level: payload.level, name: payload.name };
    },
  };
  return { service: createClassService({ classRepository, teacherRepository }), calls };
}

test('createClass saves the class against the teacher id and returns the form teacher name', async () => {
  const { service, calls } = buildService();

  const result = await service.createClass({
    level: 'Primary 1',
    name: 'Class 1A',
    teacherEmail: mary.email,
  });

  assert.deepEqual(calls, [{ level: 'Primary 1', name: 'Class 1A', formTeacherId: 7 }]);
  assert.deepEqual(result, {
    level: 'Primary 1',
    name: 'Class 1A',
    formTeacher: { name: 'Mary' },
  });
});

test('createClass throws 404 when the teacher email is unknown', async () => {
  const { service, calls } = buildService({ teacher: null });

  await assert.rejects(
    service.createClass({ level: 'Primary 1', name: 'Class 1A', teacherEmail: 'x@y.com' }),
    { statusCode: 404 },
  );
  assert.equal(calls.length, 0);
});

test('rethrowDuplicateAsConflict maps a known unique constraint to a 409', () => {
  const sqlError = Object.assign(
    new Error("Violation of UNIQUE KEY constraint 'UQ_Classes_formTeacherId'."),
    { number: 2627 },
  );

  assert.throws(
    () => rethrowDuplicateAsConflict(sqlError, { UQ_Classes_formTeacherId: 'Already a form teacher' }),
    (error) =>
      error instanceof AppError && error.statusCode === 409 && error.message === 'Already a form teacher',
  );
});

test('rethrowDuplicateAsConflict rethrows errors it does not know about', () => {
  const unknownError = new Error('connection lost');

  assert.throws(() => rethrowDuplicateAsConflict(unknownError, { UQ_X: 'x' }), unknownError);
});
