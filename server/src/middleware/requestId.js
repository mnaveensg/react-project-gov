import { randomUUID } from 'node:crypto';

// Gives each request an id and sends it back in the X-Request-Id header.
// When someone reports an error we can search the server logs with this id.
// (Always generating our own, not trusting whatever the client sends.)
export function requestId(req, res, next) {
  req.id = randomUUID();
  res.set('X-Request-Id', req.id);
  next();
}
