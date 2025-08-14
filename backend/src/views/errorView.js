class ErrorView {
  // Format validation error
  static formatValidationError(error) {
    return {
      success: false,
      error: {
        type: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: error.details || error.message,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format API error
  static formatApiError(error) {
    return {
      success: false,
      error: {
        type: 'API_ERROR',
        message: 'External API service unavailable',
        details: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format rate limit error
  static formatRateLimitError(error) {
    return {
      success: false,
      error: {
        type: 'RATE_LIMIT_ERROR',
        message: 'Too many requests',
        details: 'Rate limit exceeded. Please try again later.',
        retry_after: error.retryAfter || 60,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format generic error
  static formatGenericError(error) {
    return {
      success: false,
      error: {
        type: 'GENERIC_ERROR',
        message: error.message || 'An unexpected error occurred',
        code: error.code || 'UNKNOWN_ERROR',
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format not found error
  static formatNotFoundError(resource) {
    return {
      success: false,
      error: {
        type: 'NOT_FOUND',
        message: `${resource || 'Resource'} not found`,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format authentication error
  static formatAuthError(error) {
    return {
      success: false,
      error: {
        type: 'AUTHENTICATION_ERROR',
        message: 'Authentication failed',
        details: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format authorization error
  static formatAuthorizationError(error) {
    return {
      success: false,
      error: {
        type: 'AUTHORIZATION_ERROR',
        message: 'Access denied',
        details: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format database error
  static formatDatabaseError(error) {
    return {
      success: false,
      error: {
        type: 'DATABASE_ERROR',
        message: 'Database operation failed',
        details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format database error
  static formatDatabaseError(error) {
    return {
      success: false,
      error: {
        type: 'DATABASE_ERROR',
        message: 'Database operation failed',
        details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
        timestamp: new Date().toISOString()
      }
    };
  }
}

module.exports = ErrorView;
