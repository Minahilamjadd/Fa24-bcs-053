// Error handling helpers.

// Express 4 does not catch errors thrown inside async route functions by itself.
// This wrapper sends them to the error handler below.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Any request to /api/... that no route matched -> 404 JSON (instead of an HTML page).
function apiNotFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Last middleware: turns every error into a clean JSON answer.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // body is not valid JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  // PostgreSQL "unique violation" (for example two people registering the same email at once)
  if (err.code === '23505') {
    return res.status(409).json({ error: 'That value already exists.' });
  }
  console.error('[error]', err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
}

module.exports = { asyncHandler, apiNotFound, errorHandler };
