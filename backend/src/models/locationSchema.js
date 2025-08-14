const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['search', 'location'],
    required: true
  },
  query: {
    type: String,
    index: true
  },
  resultCount: {
    type: Number
  },
  name: {
    type: String,
    index: true
  },
  displayName: {
    type: String
  },
  coordinates: {
    lat: {
      type: Number,
      min: -90,
      max: 90
    },
    lon: {
      type: Number,
      min: -180,
      max: 180
    }
  },
  country: {
    type: String
  },
  state: {
    type: String
  },
  city: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
locationSchema.index({ type: 1, timestamp: -1 });
locationSchema.index({ 'coordinates.lat': 1, 'coordinates.lon': 1 });



// Method to get recent locations
locationSchema.statics.getRecentLocations = function(limit = 10) {
  return this.find({ type: 'location' })
    .sort({ timestamp: -1 })
    .limit(limit);
};

// Method to get location statistics
locationSchema.statics.getLocationStats = function(days = 7) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        timestamp: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          type: '$type',
          date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.date': 1 }
    }
  ]);
};

module.exports = mongoose.model('Location', locationSchema);
