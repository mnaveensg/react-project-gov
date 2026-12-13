// Errors we throw on purpose and are safe to show to the client.
// Anything that is NOT an AppError is treated as a bug and returned as a generic 500.
class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

module.exports = { AppError };
