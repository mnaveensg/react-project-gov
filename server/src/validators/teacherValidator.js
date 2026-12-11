import { readEmail, readRequiredText, throwIfAny, toPlainObject } from './fieldReaders.js';

export const CONTACT_NUMBER_PATTERN = /^\+?\d{8,15}$/;

// Takes the raw request body, returns a clean teacher object or throws a 400.
export function parseTeacherInput(input) {
  const body = toPlainObject(input);
  const errors = [];

  const name = readRequiredText(body, 'name', 100, errors);
  const subject = readRequiredText(body, 'subject', 100, errors);
  const email = readEmail(body, 'email', errors);
  const contactNumber = readRequiredText(body, 'contactNumber', 20, errors);

  if (contactNumber !== undefined && !CONTACT_NUMBER_PATTERN.test(contactNumber)) {
    errors.push('contactNumber must be 8 to 15 digits (optional leading +)');
  }

  throwIfAny(errors);
  return { name, subject, email, contactNumber };
}
