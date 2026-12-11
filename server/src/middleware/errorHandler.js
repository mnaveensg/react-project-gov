import { AppError } from '../utils/AppError.js';
import { HTTP_STATUS } from '../utils/httpStatus.js';

export function notFoundHandler(req, res) {
  res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Route not found' });
}

// Last middleware in the chain. Every error ends up here so the response
// always looks like { "error": "..." }.
// Note: express only treats this as an error handler if it has all 4 args, even if `next` is unused.
export function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ error: error.message });
  }

  // errors thrown by express.json()
  if (error.type === 'entity.parse.failed') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Request body is not valid JSON' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(HTTP_STATUS.PAYLOAD_TOO_LARGE).json({ error: 'Request body is too large' });
  }

  // Unknown error = a bug or DB problem. Log the details for us, but never send them to the client.
  console.error(`[${req.id}] Unhandled error on ${req.method} ${req.originalUrl}`, error);
  return res
    .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    .json({ error: 'Something went wrong on our side. Please try again later' });
}
