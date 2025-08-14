const mongoose = require('mongoose');

const weatherSchema = new mongoose.Schema({
  location: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['current', 'forecast'],
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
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
weatherSchema.index({ location: 1, type: 1, timestamp: -1 });

// Method to get weather history for a location
weatherSchema.statics.getHistory = function(location, type = null, limit = 10) {
  const query = { location };
  if (type) query.type = type;
  
  return this.find(query)
    .sort({ timestamp: -1 })
    .limit(limit);
};

// Method to get weather statistics
weatherSchema.statics.getStats = function(location, days = 7) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        location: location,
        timestamp: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }
        },
        count: { $sum: 1 },
        avgTemp: {
          $avg: { $ifNull: ['$data.main.temp', 0] }
        }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);
};

module.exports = mongoose.model('Weather', weatherSchema);
