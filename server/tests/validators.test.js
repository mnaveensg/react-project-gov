import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTeacherInput } from '../src/validators/teacherValidator.js';
import { parseClassInput } from '../src/validators/classValidator.js';

const validTeacher = {
  name: 'Mary',
  subject: 'Mathematics',
  email: 'teachermary@gmail.com',
  contactNumber: '68129414',
};

test('parseTeacherInput trims text and lowercases the email', () => {
  const result = parseTeacherInput({
    ...validTeacher,
    name: '  Mary  ',
    email: 'TeacherMary@Gmail.com',
  });

  assert.equal(result.name, 'Mary');
  assert.equal(result.email, 'teachermary@gmail.com');
});

test('parseTeacherInput reports every missing field in one go', () => {
  assert.throws(() => parseTeacherInput({}), {
    statusCode: 400,
    message: 'name is required, subject is required, email is required, contactNumber is required',
  });
});

test('parseTeacherInput rejects non-object bodies', () => {
  for (const body of [null, [], 'text', 42]) {
    assert.throws(() => parseTeacherInput(body), { statusCode: 400 });
  }
});

test('parseTeacherInput rejects bad email and bad contact number', () => {
  assert.throws(() => parseTeacherInput({ ...validTeacher, email: 'not-an-email' }), {
    message: 'email must be a valid email address',
  });
  assert.throws(() => parseTeacherInput({ ...validTeacher, contactNumber: '12ab' }), {
    message: 'contactNumber must be 8 to 15 digits (optional leading +)',
  });
});

test('parseTeacherInput rejects values that are too long and non-string values', () => {
  assert.throws(() => parseTeacherInput({ ...validTeacher, name: 'a'.repeat(101) }), {
    message: 'name must be at most 100 characters',
  });
  assert.throws(() => parseTeacherInput({ ...validTeacher, subject: 123 }), {
    message: 'subject is required',
  });
});

test('parseClassInput returns clean values for a valid body', () => {
  const result = parseClassInput({
    level: ' Primary 1 ',
    name: 'Class 1A',
    teacherEmail: 'TeacherMary@gmail.com',
  });

  assert.deepEqual(result, {
    level: 'Primary 1',
    name: 'Class 1A',
    teacherEmail: 'teachermary@gmail.com',
  });
});

test('parseClassInput rejects missing fields and bad email', () => {
  assert.throws(() => parseClassInput({ level: 'Primary 1' }), {
    statusCode: 400,
    message: 'name is required, teacherEmail is required',
  });
  assert.throws(() => parseClassInput({ level: 'P1', name: '1A', teacherEmail: 'nope' }), {
    message: 'teacherEmail must be a valid email address',
  });
});
