const { AppError } = require('../utils/AppError.js');
const { HTTP_STATUS } = require('../utils/httpStatus.js');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 255;

// Express gives us `{}` for non-JSON bodies, but a client can still send `[]` or `null`.
function toPlainObject(input) {
  try {
    return input !== null && typeof input === 'object' && !Array.isArray(input) ? input : {};
  } catch (error) {
    throw error;
  }
}

// Reads a required string field. Pushes a message into `errors` when it's bad,
// otherwise returns the trimmed value.
function readRequiredText(body, field, maxLength, errors) {
  try {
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
  } catch (error) {
    throw error;
  }
}

// Emails are stored lowercase so "Mary@x.com" and "mary@x.com" are the same teacher.
function readEmail(body, field, errors) {
  try {
    const value = readRequiredText(body, field, MAX_EMAIL_LENGTH, errors);
    if (value === undefined) return undefined;
    if (!EMAIL_PATTERN.test(value)) {
      errors.push(`${field} must be a valid email address`);
      return undefined;
    }
    return value.toLowerCase();
  } catch (error) {
    throw error;
  }
}

function throwIfAny(errors) {
  try {
    if (errors.length > 0) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, errors.join(', '));
    }
  } catch (error) {
    throw error;
  }
}

module.exports = { EMAIL_PATTERN, MAX_EMAIL_LENGTH, toPlainObject, readRequiredText, readEmail, throwIfAny };
