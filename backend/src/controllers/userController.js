const User = require('../models/userSchema');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validateEmail, validateApiKey } = require('../utils/validators');

class UserController {
  // Create a new user (Register)
  async register(req, res, next) {
    try {
      const { username, email, password, firstName, lastName } = req.body;

      // Validate required fields
      if (!username || !email || !password) {
        return res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: 'Username, email, and password are required',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Validate email format
      if (!validateEmail(email)) {
        return res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: 'Invalid email format',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email: email.toLowerCase() }, { username }]
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: {
            type: 'CONFLICT_ERROR',
            message: 'User with this email or username already exists',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Create new user
      const user = new User({
        username,
        email: email.toLowerCase(),
        password,
        firstName,
        lastName
      });

      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      res.status(201).json({
        success: true,
        data: {
          user: user.getProfile(),
          token,
          message: 'User registered successfully'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  // Login user
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Validate required fields
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: 'Email and password are required',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Find user by email
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: {
            type: 'AUTHENTICATION_ERROR',
            message: 'Invalid email or password',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          error: {
            type: 'AUTHENTICATION_ERROR',
            message: 'Account is deactivated',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          error: {
            type: 'AUTHENTICATION_ERROR',
            message: 'Invalid email or password',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      res.json({
        success: true,
        data: {
          user: user.getProfile(),
          token,
          message: 'Login successful'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user profile
  async getProfile(req, res, next) {
    try {
      const userId = req.user.userId;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'User not found',
            timestamp: new Date().toISOString()
          }
        });
      }

      res.json({
        success: true,
        data: {
          user: user.getProfile()
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  // Update user profile
  async updateProfile(req, res, next) {
    try {
      const userId = req.user.userId;
      const { firstName, lastName, profile, preferences } = req.body;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'User not found',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Update allowed fields
      if (firstName) user.firstName = firstName;
      if (lastName) user.lastName = lastName;
      if (profile) user.profile = { ...user.profile, ...profile };
      if (preferences) user.preferences = { ...user.preferences, ...preferences };

      await user.save();

      res.json({
        success: true,
        data: {
          user: user.getProfile(),
          message: 'Profile updated successfully'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }



  // Add favorite location
  async addFavoriteLocation(req, res, next) {
    try {
      const userId = req.user.userId;
      const { location, name, coordinates } = req.body;
      
      console.log('addFavoriteLocation - User ID:', userId);
      console.log('addFavoriteLocation - Request body:', { location, name, coordinates });

      if (!location || !name) {
        return res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: 'Location and name are required',
            timestamp: new Date().toISOString()
          }
        });
      }

      const user = await User.findById(userId);
      console.log('addFavoriteLocation - Found user:', user ? 'Yes' : 'No');
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'User not found',
            timestamp: new Date().toISOString()
          }
        });
      }

      console.log('addFavoriteLocation - Before adding favorite. Current favorites count:', user.favorites.length);
      await user.addFavorite(location, name, coordinates);
      console.log('addFavoriteLocation - After adding favorite');

      // Refresh the user object to get the updated favorites
      const updatedUser = await User.findById(userId);
      console.log('addFavoriteLocation - Updated user favorites count:', updatedUser.favorites.length);
      console.log('addFavoriteLocation - Updated user favorites:', updatedUser.favorites);

      res.json({
        success: true,
        data: {
          favorites: updatedUser.favorites,
          message: 'Favorite location added successfully'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('addFavoriteLocation error:', error);
      next(error);
    }
  }

  // Remove favorite location
  async removeFavoriteLocation(req, res, next) {
    try {
      const userId = req.user.userId;
      const { location } = req.params;

      if (!location) {
        return res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: 'Location is required',
            timestamp: new Date().toISOString()
          }
        });
      }

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'User not found',
            timestamp: new Date().toISOString()
          }
        });
      }

      await user.removeFavorite(location);

      // Refresh the user object to get the updated favorites
      const updatedUser = await User.findById(userId);

      res.json({
        success: true,
        data: {
          favorites: updatedUser.favorites,
          message: 'Favorite location removed successfully'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user favorites
  async getFavorites(req, res, next) {
    try {
      const userId = req.user.userId;
      console.log('=== GET FAVORITES DEBUG ===');
      console.log('getFavorites - User ID:', userId);
      console.log('getFavorites - req.user:', req.user);
      console.log('getFavorites - req.user.email:', req.user.email);
      console.log('getFavorites - req.user.username:', req.user.username);

      const user = await User.findById(userId);
      console.log('getFavorites - Found user:', user ? 'Yes' : 'No');
      if (user) {
        console.log('getFavorites - User email:', user.email);
        console.log('getFavorites - User username:', user.username);
        console.log('getFavorites - User favorites count:', user.favorites.length);
        console.log('getFavorites - User favorites:', user.favorites);
      } else {
        console.log('getFavorites - User not found in database');
      }
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'User not found',
            timestamp: new Date().toISOString()
          }
        });
      }

      console.log('getFavorites - Sending response with favorites count:', user.favorites.length);
      res.json({
        success: true,
        data: {
          favorites: user.favorites
        },
        timestamp: new Date().toISOString()
      });
      console.log('=== END GET FAVORITES DEBUG ===');
    } catch (error) {
      console.error('getFavorites error:', error);
      next(error);
    }
  }




}

module.exports = new UserController();
