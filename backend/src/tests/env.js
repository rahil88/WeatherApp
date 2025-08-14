// Test environment configuration

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = 3001;
process.env.WEATHER_API_KEY = 'test_api_key_for_testing';
process.env.MONGODB_URL = 'mongodb://localhost:27017/weather_app_test';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.RATE_LIMIT_WINDOW = 15;
process.env.RATE_LIMIT_MAX_REQUESTS = 100;

// Disable logging during tests
process.env.LOG_LEVEL = 'error';
