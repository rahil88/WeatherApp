const express = require('express');
const weatherRoutes = require('./weatherRoutes');
const locationRoutes = require('./locationRoutes');
const userRoutes = require('./userRoutes');
const aiRoutes = require('./aiRoutes');
const exportRoutes = require('./exportRoutes');
const { getDatabaseStatus } = require('../config/database');

const router = express.Router();

// API versioning
router.use('/v1', (req, res, next) => {
  req.apiVersion = 'v1';
  next();
});

// Mount route modules under v1
router.use('/v1/weather', weatherRoutes);
router.use('/v1/location', locationRoutes);
router.use('/v1/users', userRoutes);
router.use('/v1/ai', aiRoutes);
router.use('/v1/export', exportRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    name: 'Weather App API',
    version: '1.0.0',
    description: 'Backend API for weather application with 5-day forecast and location-based weather',
    database: getDatabaseStatus(),
    endpoints: {
      weather: {
        current: 'GET /api/v1/weather/current/:location',
        forecast: 'GET /api/v1/weather/forecast/:location',
        currentLocation: 'GET /api/v1/weather/current-location?lat=:lat&lon=:lon',
        hourly: 'GET /api/v1/weather/hourly/:location',
        alerts: 'GET /api/v1/weather/alerts/:location',
        history: 'GET /api/v1/weather/history/:location'
      },
      location: {
        search: 'GET /api/v1/location/search/:query',
        coordinates: 'GET /api/v1/location/coordinates/:lat/:lon',
        weatherByCoords: 'GET /api/v1/location/weather/:lat/:lon',

      },
      users: {
        register: 'POST /api/v1/users/register',
        login: 'POST /api/v1/users/login',
        profile: 'GET /api/v1/users/profile',
        updateProfile: 'PUT /api/v1/users/profile',
        favorites: 'GET /api/v1/users/favorites',
        addFavorite: 'POST /api/v1/users/favorites',
        removeFavorite: 'DELETE /api/v1/users/favorites/:location'
      },
      ai: {
        weatherQuery: 'POST /api/v1/ai/weather-query',
        weatherSummary: 'GET /api/v1/ai/weather-summary',
        activitySuggestions: 'GET /api/v1/ai/activity-suggestions'
      },
      export: {
        weatherData: 'POST /api/v1/export/weather',
        currentWeather: 'GET /api/v1/export/weather/:location?format=:format',
        favorites: 'GET /api/v1/export/favorites?format=:format',
        formats: 'GET /api/v1/export/formats'
      }
    },
    documentation: '/api/docs',
    health: '/health',
    database: '/api/v1/database-status'
  });
});

// Database status endpoint
router.get('/database-status', (req, res) => {
  const dbStatus = getDatabaseStatus();
  res.json({
    status: dbStatus.connected ? 'connected' : 'disconnected',
    details: dbStatus,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
