const { AppError } = require('./AppError.js');
const { HTTP_STATUS } = require('./httpStatus.js');

const UNIQUE_CONSTRAINT_VIOLATION = 2627;
const UNIQUE_INDEX_VIOLATION = 2601;

function rethrowDuplicateAsConflict(error, messagesByConstraint) {
  try {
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
  } catch (mappedError) {
    throw mappedError;
  }
}

module.exports = { rethrowDuplicateAsConflict };
