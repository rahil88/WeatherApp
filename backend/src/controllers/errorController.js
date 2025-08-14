const ErrorView = require('../views/errorView');

class ErrorController {
  // Handle 404 errors
  handleNotFound(req, res, next) {
    const error = new Error('Route not found');
    error.status = 404;
    next(error);
  }

  // Handle validation errors
  handleValidationError(err, req, res, next) {
    if (err.name === 'ValidationError') {
      const response = ErrorView.formatValidationError(err);
      return res.status(400).json(response);
    }
    next(err);
  }

  // Handle API errors
  handleApiError(err, req, res, next) {
    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
      const response = ErrorView.formatApiError(err);
      return res.status(503).json(response);
    }
    next(err);
  }

  // Handle rate limit errors
  handleRateLimitError(err, req, res, next) {
    if (err.status === 429) {
      const response = ErrorView.formatRateLimitError(err);
      return res.status(429).json(response);
    }
    next(err);
  }

  // Generic error handler
  handleGenericError(err, req, res, next) {
    const response = ErrorView.formatGenericError(err);
    res.status(err.status || 500).json(response);
  }
}

module.exports = new ErrorController();
