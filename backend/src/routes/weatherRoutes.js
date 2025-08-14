const express = require('express');
const weatherController = require('../controllers/weatherController');
const { validateLocationParam } = require('../middleware/validation');
const authMiddleware = require('../middleware/auth');
console.log('Auth middleware exports:', Object.keys(authMiddleware));
console.log('authenticateToken type:', typeof authMiddleware.authenticateToken);
const { authenticateToken } = authMiddleware;
const { rateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Apply rate limiting to all weather routes
router.use(rateLimiter);

// Apply JWT authentication to all weather routes
router.use(authenticateToken);

// Get current weather for a location
router.get('/current/:location', 
  validateLocationParam,
  weatherController.getCurrentWeather
);

// Get 5-day forecast for a location
router.get('/forecast/:location', 
  validateLocationParam,
  weatherController.getForecast
);

// Get weather for current location (GPS coordinates)
router.get('/current-location', 
  weatherController.getCurrentLocationWeather
);

// Get hourly forecast for a location
router.get('/hourly/:location', 
  validateLocationParam,
  weatherController.getHourlyForecast
);

// Get weather alerts for a location
router.get('/alerts/:location', 
  validateLocationParam,
  weatherController.getWeatherAlerts
);

// Get weather history for a location
router.get('/history/:location', 
  validateLocationParam,
  weatherController.getWeatherHistory
);

module.exports = router;
