const { body, param, query, validationResult } = require('express-validator');
const { validateLocation, validateSearchQuery: validateSearchQueryUtil } = require('../utils/validators');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        type: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: errors.array(),
        timestamp: new Date().toISOString()
      }
    });
  }
  next();
};

// Validate location parameter
const validateLocationParam = [
  param('location')
    .trim()
    .notEmpty()
    .withMessage('Location parameter is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Location must be between 2 and 100 characters'),
  handleValidationErrors
];

// Validate search query
const validateSearchQuery = [
  param('query')
    .trim()
    .notEmpty()
    .withMessage('Search query is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Search query must be between 2 and 50 characters'),
  handleValidationErrors
];

// Validate coordinates
const validateCoordinates = [
  param('lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a valid number between -90 and 90'),
  param('lon')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a valid number between -180 and 180'),
  handleValidationErrors
];

// Validate query parameters for current location
const validateCurrentLocationQuery = [
  query('lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a valid number between -90 and 90'),
  query('lon')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a valid number between -180 and 180'),
  handleValidationErrors
];

// Validate temperature unit
const validateTemperatureUnit = [
  query('unit')
    .optional()
    .isIn(['celsius', 'fahrenheit', 'kelvin'])
    .withMessage('Temperature unit must be celsius, fahrenheit, or kelvin'),
  handleValidationErrors
];

// Validate forecast days
const validateForecastDays = [
  query('days')
    .optional()
    .isInt({ min: 1, max: 7 })
    .withMessage('Forecast days must be between 1 and 7'),
  handleValidationErrors
];

// Custom validation for location format
const validateLocationFormat = (req, res, next) => {
  const { location } = req.params;
  const validationResult = validateLocation(location);
  
  if (!validationResult.isValid) {
    return res.status(400).json({
      success: false,
      error: {
        type: 'VALIDATION_ERROR',
        message: 'Invalid location format',
        details: validationResult.errors,
        timestamp: new Date().toISOString()
      }
    });
  }
  
  next();
};

// Custom validation for search query format
const validateSearchQueryFormat = (req, res, next) => {
  const { query } = req.params;
  const validationResult = validateSearchQueryUtil(query);
  
  if (!validationResult.isValid) {
    return res.status(400).json({
      success: false,
      error: {
        type: 'VALIDATION_ERROR',
        message: 'Invalid search query format',
        details: validationResult.errors,
        timestamp: new Date().toISOString()
      }
    });
  }
  
  next();
};

// User registration validation
const validateUserRegistration = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('firstName')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('First name must be less than 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Last name must be less than 50 characters'),
  handleValidationErrors
];

// User login validation
const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Validation for export requests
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

// Validation for export format query parameter
const validateExportFormat = [
  query('format')
    .isIn(['json', 'xml', 'csv', 'pdf', 'markdown'])
    .withMessage('Format must be one of: json, xml, csv, pdf, markdown')
];

module.exports = {
  handleValidationErrors,
  validateLocationParam,
  validateSearchQuery,
  validateCoordinates,
  validateCurrentLocationQuery,
  validateTemperatureUnit,
  validateForecastDays,
  validateLocationFormat,
  validateSearchQueryFormat,
  validateUserRegistration,
  validateUserLogin,
  validateExportRequest,
  validateExportFormat
};
