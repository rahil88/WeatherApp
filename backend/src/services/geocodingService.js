const axios = require('axios');
const { GEOCODING_API_BASE_URL, GEOCODING_API_KEY } = require('../config/weatherApi');

class GeocodingService {
  constructor() {
    this.apiKey = GEOCODING_API_KEY;
    this.baseURL = GEOCODING_API_BASE_URL;
  }

  // Search for locations based on query
  async searchLocations(query) {
    try {
      const response = await axios.get(`${this.baseURL}/search`, {
        params: {
          q: query,
          format: 'json',
          limit: 10,
          addressdetails: 1,
          'accept-language': 'en'
        },
        headers: {
          'User-Agent': 'WeatherApp/1.0 (https://github.com/yourusername/weatherapp; your@email.com)'
        },
        timeout: 10000
      });

      return {
        query: query,
        results: response.data.map(item => ({
          name: item.name,
          display_name: item.display_name,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          country: item.address?.country,
          state: item.address?.state,
          city: item.address?.city,
          postcode: item.address?.postcode,
          type: item.type,
          importance: item.importance
        }))
      };
    } catch (error) {
      if (error.response?.status === 400) {
        throw new Error('Invalid search query');
      }
      if (error.response?.status === 429) {
        throw new Error('Geocoding API rate limit exceeded');
      }
      throw new Error(`Geocoding API error: ${error.message}`);
    }
  }

  // Get location details by coordinates (reverse geocoding)
  async getLocationByCoordinates(lat, lon) {
    try {
      const response = await axios.get(`${this.baseURL}/reverse`, {
        params: {
          lat: lat,
          lon: lon,
          format: 'json',
          addressdetails: 1,
          'accept-language': 'en'
        },
        headers: {
          'User-Agent': 'WeatherApp/1.0 (https://github.com/yourusername/weatherapp; your@email.com)'
        },
        timeout: 10000
      });

      const data = response.data;
      return {
        name: data.name,
        display_name: data.display_name,
        lat: parseFloat(data.lat),
        lon: parseFloat(data.lon),
        country: data.address?.country,
        state: data.address?.state,
        city: data.address?.city,
        postcode: data.address?.postcode,
        type: data.type,
        importance: data.importance
      };
    } catch (error) {
      if (error.response?.status === 400) {
        throw new Error('Invalid coordinates');
      }
      if (error.response?.status === 404) {
        throw new Error('Location not found for given coordinates');
      }
      if (error.response?.status === 429) {
        throw new Error('Geocoding API rate limit exceeded');
      }
      throw new Error(`Geocoding API error: ${error.message}`);
    }
  }

  // Get timezone information for coordinates
  async getTimezoneInfo(lat, lon) {
    try {
      const response = await axios.get(`${this.baseURL}/timezone`, {
        params: {
          lat: lat,
          lon: lon,
          format: 'json'
        },
        headers: {
          'User-Agent': 'WeatherApp/1.0 (https://github.com/yourusername/weatherapp; your@email.com)'
        },
        timeout: 10000
      });

      return {
        name: response.data.timezone_id,
        offset: response.data.raw_offset,
        current_time: new Date().toISOString()
      };
    } catch (error) {
      if (error.response?.status === 400) {
        throw new Error('Invalid coordinates for timezone lookup');
      }
      if (error.response?.status === 429) {
        throw new Error('Timezone API rate limit exceeded');
      }
      throw new Error(`Timezone API error: ${error.message}`);
    }
  }

  // Get location suggestions for autocomplete
  async getLocationSuggestions(query) {
    try {
      const response = await axios.get(`${this.baseURL}/search`, {
        params: {
          q: query,
          format: 'json',
          limit: 5,
          addressdetails: 1,
          'accept-language': 'en'
        },
        headers: {
          'User-Agent': 'WeatherApp/1.0 (https://github.com/yourusername/weatherapp; your@email.com)'
        },
        timeout: 10000
      });

      return response.data.map(item => ({
        text: item.display_name,
        value: item.name,
        type: item.type,
        coordinates: {
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon)
        }
      }));
    } catch (error) {
      if (error.response?.status === 400) {
        throw new Error('Invalid search query');
      }
      if (error.response?.status === 429) {
        throw new Error('Geocoding API rate limit exceeded');
      }
      throw new Error(`Geocoding API error: ${error.message}`);
    }
  }

  // Validate coordinates format
  validateCoordinates(lat, lon) {
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);

    if (isNaN(latNum) || isNaN(lonNum)) {
      return { isValid: false, error: 'Coordinates must be valid numbers' };
    }

    if (latNum < -90 || latNum > 90) {
      return { isValid: false, error: 'Latitude must be between -90 and 90' };
    }

    if (lonNum < -180 || lonNum > 180) {
      return { isValid: false, error: 'Longitude must be between -180 and 180' };
    }

    return { isValid: true };
  }
}

module.exports = new GeocodingService();
