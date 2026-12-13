const { AppError } = require('../utils/AppError.js');
const { HTTP_STATUS } = require('../utils/httpStatus.js');
const { sendError } = require('../utils/response.js');

function notFoundHandler(req, res) {
  return sendError(res, HTTP_STATUS.NOT_FOUND);
}

function errorHandler(error, req, res, next) {
  try {
    if (error instanceof AppError) {
      return sendError(res, error.statusCode, error.message);
    }
    if (error.type === 'entity.parse.failed') {
      return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Request body is not valid JSON');
    }
    if (error.type === 'entity.too.large') {
      return sendError(res, HTTP_STATUS.PAYLOAD_TOO_LARGE);
    }

    console.error(`[${req.id}] Unhandled error on ${req.method} ${req.originalUrl}`, error);
    return sendError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  } catch (handlingError) {
    return sendError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

module.exports = { notFoundHandler, errorHandler };
