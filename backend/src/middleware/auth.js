const jwt = require('jsonwebtoken');
const User = require('../models/userSchema');
const { validateApiKey } = require('../utils/validators');

// JWT Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        type: 'AUTHENTICATION_ERROR',
        message: 'Access token is required',
        timestamp: new Date().toISOString()
      }
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(403).json({
        success: false,
        error: {
          type: 'AUTHENTICATION_ERROR',
          message: 'Invalid or expired token',
          timestamp: new Date().toISOString()
        }
      });
    }

    try {
      // Verify user still exists and is active
      const user = await User.findById(decoded.userId);
      if (!user || !user.isActive) {
        return res.status(401).json({
          success: false,
          error: {
            type: 'AUTHENTICATION_ERROR',
            message: 'User not found or account deactivated',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Add user object with role information to request
      req.user = {
        ...decoded,
        userId: decoded.userId, // Ensure userId is included
        role: user.role,
        username: user.username,
        email: user.email
      };
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: {
          type: 'INTERNAL_ERROR',
          message: 'Authentication verification failed',
          timestamp: new Date().toISOString()
        }
      });
    }
  });
};

// Admin authorization middleware
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: {
        type: 'AUTHORIZATION_ERROR',
        message: 'Admin access required',
        timestamp: new Date().toISOString()
      }
    });
  }
  
  next();
};

// Moderator authorization middleware
const requireModerator = (req, res, next) => {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'moderator')) {
    return res.status(403).json({
      success: false,
      error: {
        type: 'AUTHORIZATION_ERROR',
        message: 'Moderator or admin access required',
        timestamp: new Date().toISOString()
      }
    });
  }
  
  next();
};



// API key authentication (for future use)
const auth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'] || req.query.api_key;
  
  if (!apiKey) {
    return res.status(401).json({
      success: false,
      error: {
        type: 'AUTHENTICATION_ERROR',
        message: 'API key is required',
        timestamp: new Date().toISOString()
      }
    });
  }
  
  // Validate API key
  if (!validateApiKey(apiKey)) {
    return res.status(401).json({
      success: false,
      error: {
        type: 'AUTHENTICATION_ERROR',
        message: 'Invalid API key',
        timestamp: new Date().toISOString()
      }
    });
  }
  
  next();
};

// Rate limiting based on authentication
const authRateLimiter = (req, res, next) => {
  // Implement different rate limits for authenticated vs anonymous users
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token) {
    // Higher rate limit for authenticated users
    // Apply different rate limiting logic
  } else {
    // Lower rate limit for anonymous users
    // Apply standard rate limiting logic
  }
  
  next();
};

module.exports = {
  auth,
  authRateLimiter,
  authenticateToken,
  requireAdmin,
  requireModerator
};
