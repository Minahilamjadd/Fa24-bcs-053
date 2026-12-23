// Custom middleware #1 - request logger.
// Prints one line for every request after it finishes, e.g.:
//   [2026-12-15T11:30:00.000Z] GET /api/products 200 12ms
function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
}

module.exports = requestLogger;
