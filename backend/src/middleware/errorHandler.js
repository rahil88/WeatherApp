const ErrorView = require('../views/errorView');

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Handle specific error types
  if (err.name === 'ValidationError') {
    return res.status(400).json(ErrorView.formatValidationError(err));
  }

  if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    return res.status(503).json(ErrorView.formatApiError(err));
  }

  if (err.status === 429) {
    return res.status(429).json(ErrorView.formatRateLimitError(err));
  }

  if (err.status === 404) {
    return res.status(404).json(ErrorView.formatNotFoundError());
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: {
        type: 'CAST_ERROR',
        message: 'Invalid data format',
        details: err.message,
        timestamp: new Date().toISOString()
      }
    });
  }

  if (err.name === 'MongoError' || err.name === 'MongooseError') {
    return res.status(500).json(ErrorView.formatDatabaseError(err));
  }

  // Default error response
  const statusCode = err.status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: {
      type: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
      timestamp: new Date().toISOString()
    }
  });
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Not found handler
const notFoundHandler = (req, res) => {
  res.status(404).json(ErrorView.formatNotFoundError('Route'));
};

module.exports = {
  errorHandler,
  asyncHandler,
  notFoundHandler
};
