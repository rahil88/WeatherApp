const { VALIDATION_RULES } = require('./constants');

// Validate location input
const validateLocation = (location) => {
  const errors = [];

  if (!location || typeof location !== 'string') {
    errors.push('Location must be a string');
    return { isValid: false, errors };
  }

  const trimmedLocation = location.trim();
  
  if (trimmedLocation.length < VALIDATION_RULES.LOCATION.MIN_LENGTH) {
    errors.push(`Location must be at least ${VALIDATION_RULES.LOCATION.MIN_LENGTH} characters long`);
  }

  if (trimmedLocation.length > VALIDATION_RULES.LOCATION.MAX_LENGTH) {
    errors.push(`Location must be no more than ${VALIDATION_RULES.LOCATION.MAX_LENGTH} characters long`);
  }

  // Check if it's a valid zip code (US format)
  const zipCodeRegex = /^\d{5}(-\d{4})?$/;
  if (zipCodeRegex.test(trimmedLocation)) {
    return { isValid: true, type: 'zipcode', errors: [] };
  }

  // Check if it's coordinates
  const coordRegex = /^-?\d+\.?\d*,\s*-?\d+\.?\d*$/;
  if (coordRegex.test(trimmedLocation)) {
    const [lat, lon] = trimmedLocation.split(',').map(coord => parseFloat(coord.trim()));
    
    if (lat < VALIDATION_RULES.COORDINATES.LAT_MIN || lat > VALIDATION_RULES.COORDINATES.LAT_MAX) {
      errors.push(`Latitude must be between ${VALIDATION_RULES.COORDINATES.LAT_MIN} and ${VALIDATION_RULES.COORDINATES.LAT_MAX}`);
    }
    
    if (lon < VALIDATION_RULES.COORDINATES.LON_MIN || lon > VALIDATION_RULES.COORDINATES.LON_MAX) {
      errors.push(`Longitude must be between ${VALIDATION_RULES.COORDINATES.LON_MIN} and ${VALIDATION_RULES.COORDINATES.LON_MAX}`);
    }
    
    if (errors.length === 0) {
      return { isValid: true, type: 'coordinates', errors: [] };
    }
  }

  // Check if it's a valid text location (city, landmark, etc.)
  if (trimmedLocation.length >= VALIDATION_RULES.LOCATION.MIN_LENGTH && 
      trimmedLocation.length <= VALIDATION_RULES.LOCATION.MAX_LENGTH) {
    return { isValid: true, type: 'text', errors: [] };
  }

  return { isValid: false, errors };
};

// Validate search query
const validateSearchQuery = (query) => {
  const errors = [];

  if (!query || typeof query !== 'string') {
    errors.push('Search query must be a string');
    return { isValid: false, errors };
  }

  const trimmedQuery = query.trim();
  
  if (trimmedQuery.length < VALIDATION_RULES.SEARCH_QUERY.MIN_LENGTH) {
    errors.push(`Search query must be at least ${VALIDATION_RULES.SEARCH_QUERY.MIN_LENGTH} characters long`);
  }

  if (trimmedQuery.length > VALIDATION_RULES.SEARCH_QUERY.MAX_LENGTH) {
    errors.push(`Search query must be no more than ${VALIDATION_RULES.SEARCH_QUERY.MAX_LENGTH} characters long`);
  }

  // Check for invalid characters
  const invalidCharsRegex = /[<>{}]/;
  if (invalidCharsRegex.test(trimmedQuery)) {
    errors.push('Search query contains invalid characters');
  }

  return { 
    isValid: errors.length === 0, 
    errors 
  };
};

// Validate coordinates
const validateCoordinates = (lat, lon) => {
  const errors = [];

  const latNum = parseFloat(lat);
  const lonNum = parseFloat(lon);

  if (isNaN(latNum)) {
    errors.push('Latitude must be a valid number');
  } else if (latNum < VALIDATION_RULES.COORDINATES.LAT_MIN || latNum > VALIDATION_RULES.COORDINATES.LAT_MAX) {
    errors.push(`Latitude must be between ${VALIDATION_RULES.COORDINATES.LAT_MIN} and ${VALIDATION_RULES.COORDINATES.LAT_MAX}`);
  }

  if (isNaN(lonNum)) {
    errors.push('Longitude must be a valid number');
  } else if (lonNum < VALIDATION_RULES.COORDINATES.LON_MIN || lonNum > VALIDATION_RULES.COORDINATES.LON_MAX) {
    errors.push(`Longitude must be between ${VALIDATION_RULES.COORDINATES.LON_MIN} and ${VALIDATION_RULES.COORDINATES.LON_MAX}`);
  }

  return { 
    isValid: errors.length === 0, 
    errors 
  };
};

// Validate temperature unit
const validateTemperatureUnit = (unit) => {
  if (!unit) return { isValid: true, unit: 'celsius' };
  
  if (!VALIDATION_RULES.TEMPERATURE_UNIT.includes(unit)) {
    return { 
      isValid: false, 
      error: `Temperature unit must be one of: ${VALIDATION_RULES.TEMPERATURE_UNIT.join(', ')}` 
    };
  }

  return { isValid: true, unit };
};

// Validate forecast days
const validateForecastDays = (days) => {
  const daysNum = parseInt(days);
  
  if (isNaN(daysNum)) {
    return { 
      isValid: false, 
      error: 'Forecast days must be a valid number' 
    };
  }

  if (daysNum < VALIDATION_RULES.FORECAST_DAYS.MIN || daysNum > VALIDATION_RULES.FORECAST_DAYS.MAX) {
    return { 
      isValid: false, 
      error: `Forecast days must be between ${VALIDATION_RULES.FORECAST_DAYS.MIN} and ${VALIDATION_RULES.FORECAST_DAYS.MAX}` 
    };
  }

  return { isValid: true, days: daysNum };
};

// Validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate API key format
const validateApiKey = (apiKey) => {
  if (!apiKey || typeof apiKey !== 'string') {
    return false;
  }
  
  // Basic validation - API key should be at least 32 characters
  return apiKey.length >= 32;
};

// Sanitize input string
const sanitizeString = (input) => {
  if (typeof input !== 'string') {
    return '';
  }
  
  return input
    .trim()
    .replace(/[<>{}]/g, '') // Remove potentially dangerous characters
    .replace(/\s+/g, ' ');  // Normalize whitespace
};

// Parse coordinates string
const parseCoordinates = (coordString) => {
  const coordRegex = /^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/;
  const match = coordString.match(coordRegex);
  
  if (!match) {
    throw new Error('Invalid coordinates format. Expected: "lat,lon"');
  }
  
  const lat = parseFloat(match[1]);
  const lon = parseFloat(match[2]);
  
  if (isNaN(lat) || isNaN(lon)) {
    throw new Error('Coordinates must be valid numbers');
  }
  
  return { lat, lon };
};

module.exports = {
  validateLocation,
  validateSearchQuery,
  validateCoordinates,
  validateTemperatureUnit,
  validateForecastDays,
  validateEmail,
  validateApiKey,
  sanitizeString,
  parseCoordinates
};
