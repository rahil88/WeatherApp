const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  profile: {
    avatar: {
      type: String
    },
    bio: {
      type: String,
      maxlength: 500
    },
    location: {
      type: String
    },
    timezone: {
      type: String
    }
  },
  preferences: {
    temperatureUnit: {
      type: String,
      enum: ['celsius', 'fahrenheit', 'kelvin'],
      default: 'celsius'
    },
    language: {
      type: String,
      default: 'en'
    },
    notifications: {
      email: {
        type: Boolean,
        default: false
      },
      push: {
        type: Boolean,
        default: false
      }
    }
  },
  favorites: [{
    location: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    coordinates: {
      lat: Number,
      lon: Number
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for efficient queries
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'favorites.location': 1 });
userSchema.index({ role: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to get user profile (without password)
userSchema.methods.getProfile = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

// Method to add favorite location
userSchema.methods.addFavorite = function(location, name, coordinates = null) {
  const existingIndex = this.favorites.findIndex(fav => fav.location === location);
  
  if (existingIndex >= 0) {
    // Update existing favorite
    this.favorites[existingIndex].name = name;
    if (coordinates) {
      this.favorites[existingIndex].coordinates = coordinates;
    }
  } else {
    // Add new favorite
    this.favorites.push({
      location,
      name,
      coordinates,
      addedAt: new Date()
    });
  }
  
  return this.save();
};

// Method to remove favorite location
userSchema.methods.removeFavorite = function(location) {
  this.favorites = this.favorites.filter(fav => fav.location !== location);
  return this.save();
};

// Static method to find user by email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Static method to find user by username
userSchema.statics.findByUsername = function(username) {
  return this.findOne({ username: username });
};

module.exports = mongoose.model('User', userSchema);
