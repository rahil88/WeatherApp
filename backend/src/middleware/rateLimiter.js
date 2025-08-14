const rateLimit = require('express-rate-limit');

// Create rate limiter middleware
const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) * 60 * 1000 || 15 * 60 * 1000, // 15 minutes default
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: {
      type: 'RATE_LIMIT_ERROR',
      message: 'Too many requests from this IP',
      details: 'Please try again later',
      retry_after: Math.ceil((parseInt(process.env.RATE_LIMIT_WINDOW) || 15) * 60),
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: {
        type: 'RATE_LIMIT_ERROR',
        message: 'Too many requests',
        details: 'Rate limit exceeded. Please try again later.',
        retry_after: Math.ceil((parseInt(process.env.RATE_LIMIT_WINDOW) || 15) * 60),
        timestamp: new Date().toISOString()
      }
    });
  }
});

// Stricter rate limiter for weather API calls (more expensive operations)
const weatherRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 weather requests per windowMs
  message: {
    success: false,
    error: {
      type: 'RATE_LIMIT_ERROR',
      message: 'Too many weather API requests',
      details: 'Please try again later',
      retry_after: 900, // 15 minutes
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Stricter rate limiter for location search (geocoding API calls)
const locationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 location search requests per windowMs
  message: {
    success: false,
    error: {
      type: 'RATE_LIMIT_ERROR',
      message: 'Too many location search requests',
      details: 'Please try again later',
      retry_after: 900, // 15 minutes
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  rateLimiter,
  weatherRateLimiter,
  locationRateLimiter
};
