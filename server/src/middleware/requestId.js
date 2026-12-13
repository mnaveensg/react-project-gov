const { randomUUID } = require('node:crypto');

// Gives each request an id and sends it back in the X-Request-Id header.
// When someone reports an error we can search the server logs with this id.
// (Always generating our own, not trusting whatever the client sends.)
function requestId(req, res, next) {
  try {
    req.id = randomUUID();
    res.set('X-Request-Id', req.id);
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { requestId };
