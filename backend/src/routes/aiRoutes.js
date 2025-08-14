const express = require('express');
const { body, query } = require('express-validator');
const aiController = require('../controllers/aiController');
const { authenticateToken } = require('../middleware/auth');
const { rateLimiter, weatherRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Validation middleware
const validateWeatherQuery = [
  body('query')
    .trim()
    .isLength({ min: 3, max: 500 })
    .withMessage('Query must be between 3 and 500 characters'),
  body('location')
    .isObject()
    .withMessage('Location must be an object'),
  body('location.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('location.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('units')
    .optional()
    .isIn(['metric', 'imperial'])
    .withMessage('Units must be either metric or imperial')
];

const validateCoordinates = [
  query('lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  query('lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  query('units')
    .optional()
    .isIn(['metric', 'imperial'])
    .withMessage('Units must be either metric or imperial')
];

// AI Weather Query - Process natural language queries
// POST /api/ai/weather-query
router.post('/weather-query', 
  authenticateToken, 
  weatherRateLimiter, // Use weather-specific rate limiter
  validateWeatherQuery,
  aiController.processWeatherQuery
);

// AI Weather Summary - Get AI-powered weather summary
// GET /api/ai/weather-summary
router.get('/weather-summary',
  authenticateToken,
  weatherRateLimiter, // Use weather-specific rate limiter
  validateCoordinates,
  aiController.getWeatherSummary
);

// AI Activity Suggestions - Get weather-based activity recommendations
// GET /api/ai/activity-suggestions
router.get('/activity-suggestions',
  authenticateToken,
  weatherRateLimiter, // Use weather-specific rate limiter
  validateCoordinates,
  aiController.getActivitySuggestions
);

module.exports = router;
