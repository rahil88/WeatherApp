const express = require('express');
const userController = require('../controllers/userController');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');
const { rateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Apply rate limiting to all user routes
router.use(rateLimiter);

// Public routes (no authentication required)
router.post('/register', validateUserRegistration, userController.register);
router.post('/login', validateUserLogin, userController.login);

// Protected routes (authentication required)
router.use(authenticateToken);

// User profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

// Favorite locations routes
router.get('/favorites', userController.getFavorites);
router.post('/favorites', userController.addFavoriteLocation);
router.delete('/favorites/:location', userController.removeFavoriteLocation);





module.exports = router;
