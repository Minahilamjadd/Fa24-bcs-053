function renderNotFound(res, message = 'Page not found') {
  res.status(404).render('not-found', { title: `${message} | COUGAR`, bodyClass: '', message });
}

// Catch-all: reached only when no route above matched
function notFound(req, res) {
  renderNotFound(res);
}

// Error handler: Express recognises it by its four parameters
function errorHandler(err, req, res, next) {
  console.error(err); // full details stay on the server
  if (res.headersSent) return next(err);
  res.status(500).render('error', { title: 'Error | COUGAR', bodyClass: '' });
}

module.exports = { renderNotFound, notFound, errorHandler };
