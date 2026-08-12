function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
}

function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const isOperational = status < 500;

  if (!isOperational) {
    console.error('[ERROR]', err);
  }

  const body = {
    success: false,
    message: isOperational ? err.message : 'Terjadi kesalahan pada server',
  };

  if (isOperational && err.details) {
    body.details = err.details;
  }

  res.status(status).json(body);
}

module.exports = { notFoundHandler, errorHandler };
