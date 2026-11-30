export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || error.status || 500;
  const payload = {
    success: false,
    message: error.message || 'Server error'
  };

  if (error.name === 'ValidationError') {
    payload.message = 'Validation failed';
    payload.errors = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json(payload);
  }

  if (error.code === 11000) {
    payload.message = 'Duplicate value detected';
    payload.fields = Object.keys(error.keyPattern || {});
    return res.status(409).json(payload);
  }

  if (process.env.NODE_ENV !== 'production') {
    payload.stack = error.stack;
  }

  return res.status(statusCode).json(payload);
}

