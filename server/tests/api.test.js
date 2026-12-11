import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { AppError } from '../src/utils/AppError.js';

// These tests hit the real express app over HTTP, only the services are fake (no DB needed).
const savedTeachers = [];

const teacherService = {
  registerTeacher: async (teacher) => {
    if (teacher.email === 'dup@gmail.com') {
      throw new AppError(409, 'A teacher with this email already exists');
    }
    savedTeachers.push(teacher);
    return teacher;
  },
  listTeachers: async () => savedTeachers,
};

const classService = {
  createClass: async () => {
    throw new Error('db exploded: password=super-secret');
  },
  listClasses: async () => [{ level: 'Primary 1', name: 'Class 1A', formTeacher: { name: 'Mary' } }],
};

let server;
let baseUrl;

before(async () => {
  const app = createApp({ teacherService, classService, corsOrigin: 'http://localhost:5173' });
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

function postJson(path, body, rawBody) {
  return fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: rawBody ?? JSON.stringify(body),
  });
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
    level: 'Primary 1',
    name: 'Class 1A',
    teacherEmail: 'teachermary@gmail.com',
  });
  const text = await response.text();

  assert.equal(response.status, 500);
  assert.ok(!text.includes('super-secret'));
  assert.ok(response.headers.get('x-request-id'));
});

test('unknown routes return 404 with { error }', async () => {
  const response = await fetch(`${baseUrl}/api/nope`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'Route not found' });
});

test('security headers are set and x-powered-by is hidden', async () => {
  const response = await fetch(`${baseUrl}/api/health`);

  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-powered-by'), null);
});
