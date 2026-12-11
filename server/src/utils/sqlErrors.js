import { AppError } from './AppError.js';
import { HTTP_STATUS } from './httpStatus.js';

// SQL Server error numbers for "duplicate key"
const UNIQUE_CONSTRAINT_VIOLATION = 2627;
const UNIQUE_INDEX_VIOLATION = 2601;

// Turns a raw SQL duplicate-key error into a friendly 409.
// `messagesByConstraint` looks like { UQ_Teachers_email: 'Email already used' }.
// If it's not a duplicate we know about, we rethrow the original error untouched.
export function rethrowDuplicateAsConflict(error, messagesByConstraint) {
  const isDuplicate =
    error?.number === UNIQUE_CONSTRAINT_VIOLATION || error?.number === UNIQUE_INDEX_VIOLATION;

  if (isDuplicate) {
    const constraintName = Object.keys(messagesByConstraint).find((name) =>
      error.message.includes(name),
    );
    if (constraintName) {
      throw new AppError(HTTP_STATUS.CONFLICT, messagesByConstraint[constraintName]);
    }
  }
  throw error;
}
