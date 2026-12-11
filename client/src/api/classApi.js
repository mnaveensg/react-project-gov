import { request } from './httpClient.js';

export async function getClasses(signal) {
  const payload = await request('/classes', { signal });
  return payload.data;
}

export async function createClass(classData) {
  const payload = await request('/classes', { method: 'POST', body: classData });
  return payload.data;
}
