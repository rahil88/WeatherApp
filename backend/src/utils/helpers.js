// Helper utility functions

// Format temperature with unit
const formatTemperature = (temp, unit = 'celsius') => {
  if (unit === 'fahrenheit') {
    return Math.round((temp - 273.15) * 9/5 + 32);
  }
  if (unit === 'celsius') {
    return Math.round(temp - 273.15);
  }
  return Math.round(temp); // Kelvin
};

// Format wind direction
const formatWindDirection = (degrees) => {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
};

// Format wind speed
const formatWindSpeed = (speed, unit = 'm/s') => {
  if (unit === 'mph') {
    return Math.round(speed * 2.237);
  }
  if (unit === 'km/h') {
    return Math.round(speed * 3.6);
  }
  return Math.round(speed); // m/s
};

// Format pressure
const formatPressure = (pressure, unit = 'hPa') => {
  if (unit === 'mmHg') {
    return Math.round(pressure * 0.750062);
  }
  if (unit === 'inHg') {
    return Math.round(pressure * 0.02953);
  }
  return Math.round(pressure); // hPa
};

// Format visibility
const formatVisibility = (visibility, unit = 'm') => {
  if (unit === 'km') {
    return (visibility / 1000).toFixed(1);
  }
  if (unit === 'mi') {
    return (visibility / 1609.34).toFixed(1);
  }
  return Math.round(visibility); // meters
};

// Get weather icon URL
const getWeatherIconUrl = (iconCode, size = '2x') => {
  return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
};

// Get weather description
const getWeatherDescription = (conditionCode) => {
  const descriptions = {
    200: 'Thunderstorm with light rain',
    201: 'Thunderstorm with rain',
    202: 'Thunderstorm with heavy rain',
    300: 'Light drizzle',
    301: 'Drizzle',
    302: 'Heavy drizzle',
    500: 'Light rain',
    501: 'Moderate rain',
    502: 'Heavy rain',
    600: 'Light snow',
    601: 'Snow',
    602: 'Heavy snow',
    700: 'Mist',
    800: 'Clear sky',
    801: 'Few clouds',
    802: 'Scattered clouds',
    803: 'Broken clouds',
    804: 'Overcast clouds'
  };
  
  return descriptions[conditionCode] || 'Unknown weather condition';
};

// Format date
const formatDate = (timestamp, format = 'ISO') => {
  const date = new Date(timestamp * 1000);
  
  switch (format) {
    case 'ISO':
      return date.toISOString();
    case 'LOCALE':
      return date.toLocaleDateString();
    case 'DAY':
      return date.toLocaleDateString('en-US', { weekday: 'long' });
    case 'SHORT_DAY':
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    case 'TIME':
      return date.toLocaleTimeString();
    case 'DATETIME':
      return date.toLocaleString();
    default:
      return date.toISOString();
  }
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Generate cache key
const generateCacheKey = (prefix, ...parts) => {
  return `${prefix}:${parts.join(':')}`;
};

// Debounce function
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function
const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Deep clone object
const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (typeof obj === 'object') {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
};

// Generate random string
const generateRandomString = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Check if object is empty
const isEmpty = (obj) => {
  if (obj == null) return true;
  if (Array.isArray(obj) || typeof obj === 'string') return obj.length === 0;
  return Object.keys(obj).length === 0;
};

// Sleep function
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Retry function with exponential backoff
const retry = async (fn, maxAttempts = 3, delay = 1000) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxAttempts) throw error;
      await sleep(delay * Math.pow(2, attempt - 1));
    }
  }
};

module.exports = {
  formatTemperature,
  formatWindDirection,
  formatWindSpeed,
  formatPressure,
  formatVisibility,
  getWeatherIconUrl,
  getWeatherDescription,
  formatDate,
  calculateDistance,
  generateCacheKey,
  debounce,
  throttle,
  deepClone,
  generateRandomString,
  isEmpty,
  sleep,
  retry
};
