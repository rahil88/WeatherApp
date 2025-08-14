const express = require('express');
const locationController = require('../controllers/locationController');
const { validateSearchQuery, validateCoordinates } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');
const { rateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Apply rate limiting to all location routes
router.use(rateLimiter);

// Search for locations (public - no authentication required)
router.get('/search/:query', 
  validateSearchQuery,
  locationController.searchLocations
);

// Apply JWT authentication to other location routes
router.use(authenticateToken);

// Get location details by coordinates
router.get('/coordinates/:lat/:lon', 
  validateCoordinates,
  locationController.getLocationByCoordinates
);

// Get weather by coordinates (combined endpoint)
router.get('/weather/:lat/:lon', 
  validateCoordinates,
  locationController.getWeatherByCoordinates
);





module.exports = router;
