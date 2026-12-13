function asyncHandler(handler) {
  return function handledAsyncRoute(req, res, next) {
    try {
      Promise.resolve(handler(req, res, next)).catch(next);
    } catch (error) {
      next(error);
    }
  };
}

module.exports = { asyncHandler };
