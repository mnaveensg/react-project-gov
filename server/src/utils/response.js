const DEFAULT_ERROR_MESSAGES = {
  400: 'The request is invalid',
  401: 'Authentication is required',
  403: 'You do not have permission to perform this action',
  404: 'Resource not found',
  409: 'The request conflicts with existing data',
  413: 'Request body is too large',
  429: 'Too many requests, please try again later',
  500: 'Something went wrong on our side. Please try again later',
};

function getErrorMessage(statusCode, message) {
  if (typeof message === 'string' && message.trim()) return message;
  return DEFAULT_ERROR_MESSAGES[statusCode] ?? 'Request failed';
}

function sendError(res, statusCode, message) {
  try {
    return res.status(statusCode).json({ error: getErrorMessage(statusCode, message) });
  } catch (error) {
    throw error;
  }
}

module.exports = { DEFAULT_ERROR_MESSAGES, getErrorMessage, sendError };
