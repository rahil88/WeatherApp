const axios = require('axios');
const { WEATHER_API_BASE_URL, WEATHER_API_KEY } = require('../config/weatherApi');

class WeatherService {
  constructor() {
    this.apiKey = WEATHER_API_KEY;
    this.baseURL = WEATHER_API_BASE_URL;
  }

  // Get current weather for a location
  async getCurrentWeather(location) {
    try {
      const response = await axios.get(`${this.baseURL}/weather`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: 'metric'
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error(`Location '${location}' not found`);
      }
      if (error.response?.status === 401) {
        throw new Error('Invalid API key');
      }
      if (error.response?.status === 429) {
        throw new Error('Weather API rate limit exceeded');
      }
      throw new Error(`Weather API error: ${error.message}`);
    }
  }

  // Get 5-day forecast for a location
  async getForecast(location) {
    try {
      const response = await axios.get(`${this.baseURL}/forecast`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: 'metric',
          cnt: 40 // 5 days * 8 forecasts per day
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error(`Location '${location}' not found`);
      }
      if (error.response?.status === 401) {
        throw new Error('Invalid API key');
      }
      if (error.response?.status === 429) {
        throw new Error('Weather API rate limit exceeded');
      }
      throw new Error(`Weather API error: ${error.message}`);
    }
  }

  // Get weather by coordinates
  async getWeatherByCoordinates(lat, lon, units = 'metric') {
    try {
      const response = await axios.get(`${this.baseURL}/weather`, {
        params: {
          lat: lat,
          lon: lon,
          appid: this.apiKey,
          units: units
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        throw new Error('Invalid coordinates');
      }
      if (error.response?.status === 401) {
        throw new Error('Invalid API key');
      }
      if (error.response?.status === 429) {
        throw new Error('Weather API rate limit exceeded');
      }
      throw new Error(`Weather API error: ${error.message}`);
    }
  }

  // Get forecast by coordinates
  async getForecastByCoordinates(lat, lon, units = 'metric') {
    try {
      const response = await axios.get(`${this.baseURL}/forecast`, {
        params: {
          lat: lat,
          lon: lon,
          appid: this.apiKey,
          units: units,
          cnt: 40
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        throw new Error('Invalid coordinates');
      }
      if (error.response?.status === 401) {
        throw new Error('Invalid API key');
      }
      if (error.response?.status === 429) {
        throw new Error('Weather API rate limit exceeded');
      }
      throw new Error(`Weather API error: ${error.message}`);
    }
  }

  // Get hourly forecast by coordinates
  async getHourlyForecastByCoordinates(lat, lon) {
    try {
      const response = await axios.get(`${this.baseURL}/forecast`, {
        params: {
          lat: lat,
          lon: lon,
          appid: this.apiKey,
          units: 'metric',
          cnt: 24 // 24 hours
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        throw new Error('Invalid coordinates');
      }
      if (error.response?.status === 401) {
        throw new Error('Invalid API key');
      }
      if (error.response?.status === 429) {
        throw new Error('Weather API rate limit exceeded');
      }
      throw new Error(`Weather API error: ${error.message}`);
    }
  }

  // Get weather alerts by coordinates
  async getWeatherAlertsByCoordinates(lat, lon) {
    try {
      // Try to get alerts using the onecall endpoint (requires paid plan)
      const response = await axios.get(`${this.baseURL}/onecall`, {
        params: {
          lat: lat,
          lon: lon,
          appid: this.apiKey,
          exclude: 'current,minutely,hourly,daily',
          units: 'metric'
        },
        timeout: 10000
      });

      return response.data.alerts || [];
    } catch (error) {
      // If onecall endpoint fails (usually due to free plan), return empty alerts
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('Weather alerts not available with current API plan, returning empty alerts');
        return [];
      }
      if (error.response?.status === 400) {
        throw new Error('Invalid coordinates');
      }
      if (error.response?.status === 429) {
        throw new Error('Weather API rate limit exceeded');
      }
      // For other errors, also return empty alerts instead of failing
      console.log('Weather alerts endpoint error, returning empty alerts:', error.message);
      return [];
    }
  }

  // Get weather alerts for a location
  async getWeatherAlerts(location) {
    try {
      // Try to get alerts using the onecall endpoint (requires paid plan)
      const response = await axios.get(`${this.baseURL}/onecall`, {
        params: {
          q: location,
          appid: this.apiKey,
          exclude: 'current,minutely,hourly,daily',
          units: 'metric'
        },
        timeout: 10000
      });

      return response.data.alerts || [];
    } catch (error) {
      // If onecall endpoint fails (usually due to free plan), return empty alerts
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('Weather alerts not available with current API plan, returning empty alerts');
        return [];
      }
      if (error.response?.status === 404) {
        throw new Error(`Location '${location}' not found`);
      }
      if (error.response?.status === 429) {
        throw new Error('Weather API rate limit exceeded');
      }
      // For other errors, also return empty alerts instead of failing
      console.log('Weather alerts endpoint error, returning empty alerts:', error.message);
      return [];
    }
  }

  // Get hourly forecast for a location
  async getHourlyForecast(location) {
    try {
      const response = await axios.get(`${this.baseURL}/forecast`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: 'metric',
          cnt: 24 // 24 hours
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error(`Location '${location}' not found`);
      }
      if (error.response?.status === 401) {
        throw new Error('Invalid API key');
      }
      if (error.response?.status === 429) {
        throw new Error('Weather API rate limit exceeded');
      }
      throw new Error(`Weather API error: ${error.message}`);
    }
  }
}

module.exports = new WeatherService();
