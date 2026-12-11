import { request } from './httpClient.js';

export async function getTeachers(signal) {
  const payload = await request('/teachers', { signal });
  return payload.data;
}

export async function createTeacher(teacher) {
  const payload = await request('/teachers', { method: 'POST', body: teacher });
  return payload.data;
}
