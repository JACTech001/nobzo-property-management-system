function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  const message = status === 500 ? 'Internal server error' : (err.message || 'Request failed');

  if (status === 500) console.error(err);

  res.status(status).json({
    success: false,
    message
  });
}

module.exports = { notFound, errorHandler };
