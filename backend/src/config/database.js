const mongoose = require('mongoose');

// MongoDB Configuration
const databaseConfig = {
  mongodb: {
    url: process.env.MONGODB_URL || 'mongodb://localhost:27017/weather_app',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false
    }
  }
};

// Database connection function
const connectDatabase = async () => {
  try {
    const { url, options } = databaseConfig.mongodb;
    
    await mongoose.connect(url, options);
    
    console.log('✅ MongoDB connected successfully');
    
    // Handle connection events
    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });
    
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

// Database disconnect function
const disconnectDatabase = async () => {
  try {
    await mongoose.disconnect();
    console.log('✅ MongoDB disconnected successfully');
    return true;
  } catch (error) {
    console.error('❌ Database disconnect error:', error.message);
    return false;
  }
};

// Get database status
const getDatabaseStatus = () => {
  return {
    connected: mongoose.connection.readyState === 1,
    state: mongoose.connection.readyState,
    name: mongoose.connection.name,
    host: mongoose.connection.host,
    port: mongoose.connection.port
  };
};

module.exports = {
  databaseConfig,
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus
};
