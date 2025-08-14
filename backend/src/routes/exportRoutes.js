const express = require('express');
const { body, query } = require('express-validator');
const exportController = require('../controllers/exportController');
const { authenticateToken } = require('../middleware/auth');
const { rateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Apply rate limiting to all export routes
router.use(rateLimiter);

// Apply JWT authentication to all export routes
router.use(authenticateToken);

// Validation middleware
const validateExportRequest = [
  body('format')
    .isIn(['json', 'xml', 'csv', 'pdf', 'markdown'])
    .withMessage('Format must be one of: json, xml, csv, pdf, markdown'),
  body('location')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Location must be a string between 1 and 100 characters'),
  body('type')
    .optional()
    .isIn(['current', 'forecast'])
    .withMessage('Type must be either current or forecast'),
  body('dateRange')
    .optional()
    .isObject()
    .withMessage('Date range must be an object'),
  body('dateRange.startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  body('dateRange.endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date')
];

const validateFormatQuery = [
  query('format')
    .isIn(['json', 'xml', 'csv', 'pdf', 'markdown'])
    .withMessage('Format must be one of: json, xml, csv, pdf, markdown')
];

// Export weather data with filters
// POST /api/v1/export/weather
router.post('/weather', 
  validateExportRequest,
  exportController.exportWeatherData
);

// Export current weather for a specific location
// GET /api/v1/export/weather/:location
router.get('/weather/:location', 
  validateFormatQuery,
  exportController.exportCurrentWeather
);

// Export user's favorite locations
// GET /api/v1/export/favorites
router.get('/favorites', 
  validateFormatQuery,
  exportController.exportFavorites
);

// Get available export formats
// GET /api/v1/export/formats
router.get('/formats', 
  exportController.getExportFormats
);

module.exports = router;
