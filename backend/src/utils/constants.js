// Application Constants

// Database TTL values (in seconds) - for future use
const DB_TTL = {
  WEATHER_HISTORY: 2592000,  // 30 days
  LOCATION_HISTORY: 2592000, // 30 days
  USER_SESSIONS: 86400       // 24 hours
};

// API Rate Limits
const RATE_LIMITS = {
  GENERAL: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100
  },
  WEATHER: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 50
  },
  LOCATION: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 30
  }
};

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503
};

// Error Types
const ERROR_TYPES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
  API_ERROR: 'API_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR'
};

// Weather Units
const WEATHER_UNITS = {
  CELSIUS: 'celsius',
  FAHRENHEIT: 'fahrenheit',
  KELVIN: 'kelvin'
};

// Location Types
const LOCATION_TYPES = {
  CITY: 'city',
  TOWN: 'town',
  VILLAGE: 'village',
  SUBURB: 'suburb',
  NEIGHBOURHOOD: 'neighbourhood',
  POSTCODE: 'postcode',
  COORDINATES: 'coordinates'
};

// API Response Formats
const RESPONSE_FORMATS = {
  SUCCESS: {
    success: true,
    data: null,
    timestamp: null
  },
  ERROR: {
    success: false,
    error: {
      type: null,
      message: null,
      details: null,
      timestamp: null
    }
  }
};

// Validation Rules
const VALIDATION_RULES = {
  LOCATION: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100
  },
  SEARCH_QUERY: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50
  },
  COORDINATES: {
    LAT_MIN: -90,
    LAT_MAX: 90,
    LON_MIN: -180,
    LON_MAX: 180
  },
  TEMPERATURE_UNIT: ['celsius', 'fahrenheit', 'kelvin'],
  FORECAST_DAYS: {
    MIN: 1,
    MAX: 7
  }
};

// Weather Icons
const WEATHER_ICONS = {
  CLEAR_DAY: '01d',
  CLEAR_NIGHT: '01n',
  FEW_CLOUDS_DAY: '02d',
  FEW_CLOUDS_NIGHT: '02n',
  SCATTERED_CLOUDS_DAY: '03d',
  SCATTERED_CLOUDS_NIGHT: '03n',
  BROKEN_CLOUDS_DAY: '04d',
  BROKEN_CLOUDS_NIGHT: '04n',
  SHOWER_RAIN_DAY: '09d',
  SHOWER_RAIN_NIGHT: '09n',
  RAIN_DAY: '10d',
  RAIN_NIGHT: '10n',
  THUNDERSTORM_DAY: '11d',
  THUNDERSTORM_NIGHT: '11n',
  SNOW_DAY: '13d',
  SNOW_NIGHT: '13n',
  MIST_DAY: '50d',
  MIST_NIGHT: '50n'
};

// Environment Variables
const ENV_VARS = {
  REQUIRED: [
    'WEATHER_API_KEY',
    'MONGODB_URL'
  ],
  OPTIONAL: [
    'PORT',
    'NODE_ENV',
    'JWT_SECRET',
    'RATE_LIMIT_WINDOW',
    'RATE_LIMIT_MAX_REQUESTS'
  ]
};

module.exports = {
  DB_TTL,
  RATE_LIMITS,
  HTTP_STATUS,
  ERROR_TYPES,
  WEATHER_UNITS,
  LOCATION_TYPES,
  RESPONSE_FORMATS,
  VALIDATION_RULES,
  WEATHER_ICONS,
  ENV_VARS
};
