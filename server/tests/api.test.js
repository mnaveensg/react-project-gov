const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app.js');
const { AppError } = require('../src/utils/AppError.js');
const { createTeacherController } = require('../src/controllers/teacherController.js');
const { createClassController } = require('../src/controllers/classController.js');

const savedTeachers = [];

const teacherService = {
  registerTeacher: async (teacher) => {
    try {
      if (teacher.email === 'dup@gmail.com') {
        throw new AppError(409, 'A teacher with this email already exists');
      }
      savedTeachers.push(teacher);
      return teacher;
    } catch (error) {
      throw error;
    }
  },
  listTeachers: async () => {
    try {
      return savedTeachers;
    } catch (error) {
      throw error;
    }
  },
};

const classService = {
  createClass: async () => {
    try {
      throw new Error('db exploded: password=super-secret');
    } catch (error) {
      throw error;
    }
  },
  listClasses: async () => {
    try {
      return [{ level: 'Primary 1', name: 'Class 1A', formTeacher: { name: 'Mary' } }];
    } catch (error) {
      throw error;
    }
  },
};

let server;
let baseUrl;

before(async () => {
  try {
    const teacherController = createTeacherController({ teacherService });
    const classController = createClassController({ classService });
    const app = createApp({ teacherController, classController, corsOrigin: 'http://localhost:5173' });
    await new Promise((resolve) => {
      server = app.listen(0, resolve);
    });
    baseUrl = `http://localhost:${server.address().port}`;
  } catch (error) {
    throw error;
  }
});

after(() => {
  try {
    server.close();
  } catch (error) {
    throw error;
  }
});

function postJson(path, body, rawBody) {
  try {
    return fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: rawBody ?? JSON.stringify(body),
    });
  } catch (error) {
    throw error;
  }
}

const validTeacher = {
  name: 'Mary',
  subject: 'Mathematics',
  email: 'teachermary@gmail.com',
  contactNumber: '68129414',
};

test('POST /api/teachers returns 201 for a valid teacher', async () => {
  const response = await postJson('/api/teachers', validTeacher);
  assert.equal(response.status, 201);
  assert.deepEqual((await response.json()).data, validTeacher);
});

test('POST /api/teachers returns 400 with { error } for an invalid body', async () => {
  const response = await postJson('/api/teachers', { name: 'Mary' });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.match(body.error, /subject is required/);
});

test('POST /api/teachers returns 400 for broken JSON', async () => {
  const response = await postJson('/api/teachers', undefined, '{ not json');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Request body is not valid JSON' });
});

test('POST /api/teachers returns 409 when the service reports a duplicate', async () => {
  const response = await postJson('/api/teachers', { ...validTeacher, email: 'dup@gmail.com' });
  assert.equal(response.status, 409);
});

test('GET /api/teachers returns 200 with the { data } wrapper', async () => {
  const response = await fetch(`${baseUrl}/api/teachers`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(body.data));
});

test('GET /api/classes returns the class list', async () => {
  const response = await fetch(`${baseUrl}/api/classes`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.data[0].formTeacher.name, 'Mary');
});

test('unexpected errors become a generic 500 and do not leak details', async () => {
  const response = await postJson('/api/classes', {
    level: 'Primary 1', name: 'Class 1A', teacherEmail: 'teachermary@gmail.com',
  });
  const text = await response.text();
  assert.equal(response.status, 500);
  assert.deepEqual(JSON.parse(text), {
    error: 'Something went wrong on our side. Please try again later',
  });
  assert.ok(!text.includes('super-secret'));
});

test('unknown routes return 404 with { error }', async () => {
  const response = await fetch(`${baseUrl}/api/nope`);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'Resource not found' });
});

test('security headers are set and x-powered-by is hidden', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-powered-by'), null);
});
