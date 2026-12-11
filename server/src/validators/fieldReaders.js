import { AppError } from '../utils/AppError.js';
import { HTTP_STATUS } from '../utils/httpStatus.js';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_EMAIL_LENGTH = 255;

// Express gives us `{}` for non-JSON bodies, but a client can still send `[]` or `null`.
export function toPlainObject(input) {
  return input !== null && typeof input === 'object' && !Array.isArray(input) ? input : {};
}

// Reads a required string field. Pushes a message into `errors` when it's bad,
// otherwise returns the trimmed value.
export function readRequiredText(body, field, maxLength, errors) {
  const value = body[field];

  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`${field} is required`);
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    errors.push(`${field} must be at most ${maxLength} characters`);
    return undefined;
  }
  return trimmed;
}

// Emails are stored lowercase so "Mary@x.com" and "mary@x.com" are the same teacher.
export function readEmail(body, field, errors) {
  const value = readRequiredText(body, field, MAX_EMAIL_LENGTH, errors);
  if (value === undefined) return undefined;

  if (!EMAIL_PATTERN.test(value)) {
    errors.push(`${field} must be a valid email address`);
    return undefined;
  }
  return value.toLowerCase();
}

export function throwIfAny(errors) {
  if (errors.length > 0) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, errors.join(', '));
  }
}
