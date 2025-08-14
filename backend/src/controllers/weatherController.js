const WeatherService = require('../services/weatherService');
const Weather = require('../models/weatherSchema');
const WeatherView = require('../views/weatherView');
const { validateLocation } = require('../utils/validators');

class WeatherController {
  // Get current weather for a location
  async getCurrentWeather(req, res, next) {
    try {
      const { location } = req.params;
      
      // Check if location is coordinates (lat,lon format)
      const coordMatch = location.match(/^(-?\d+\.?\d*),(-?\d+\.?\d*)$/);
      
      let weatherData;
      if (coordMatch) {
        // Handle coordinates
        const lat = parseFloat(coordMatch[1]);
        const lon = parseFloat(coordMatch[2]);
        
        // Validate coordinates
        if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
          return res.status(400).json({
            error: 'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.'
          });
        }
        
        // Get weather by coordinates
        weatherData = await WeatherService.getWeatherByCoordinates(lat, lon);
      } else {
        // Handle location name
        // Validate location input
        const validationResult = validateLocation(location);
        if (!validationResult.isValid) {
          return res.status(400).json({
            error: 'Invalid location format',
            details: validationResult.errors
          });
        }
        
        // Get weather by location name
        weatherData = await WeatherService.getCurrentWeather(location);
      }
      
      // Save to database for history
      await this.saveWeatherToHistory(location, weatherData);
      
      // Format response using view
      const response = WeatherView.formatCurrentWeather(weatherData);
      
      // Add user-specific data
      response.data.user = {
        authenticated: true,
        userId: req.user.userId,
        role: req.user.role
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  // Get 5-day forecast for a location
  async getForecast(req, res, next) {
    try {
      const { location } = req.params;
      
      // Check if location is coordinates (lat,lon format)
      const coordMatch = location.match(/^(-?\d+\.?\d*),(-?\d+\.?\d*)$/);
      
      let forecastData;
      if (coordMatch) {
        // Handle coordinates
        const lat = parseFloat(coordMatch[1]);
        const lon = parseFloat(coordMatch[2]);
        
        // Validate coordinates
        if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
          return res.status(400).json({
            error: 'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.'
          });
        }
        
        // Get forecast by coordinates
        forecastData = await WeatherService.getForecastByCoordinates(lat, lon);
      } else {
        // Handle location name
        // Validate location input
        const validationResult = validateLocation(location);
        if (!validationResult.isValid) {
          return res.status(400).json({
            error: 'Invalid location format',
            details: validationResult.errors
          });
        }
        
        // Get forecast by location name
        forecastData = await WeatherService.getForecast(location);
      }
      
      // Save forecast to database
      await this.saveForecastToHistory(location, forecastData);
      
      // Format response using view
      const response = WeatherView.formatForecast(forecastData);
      
      // Add user-specific data
      response.data.user = {
        authenticated: true,
        userId: req.user.userId,
        role: req.user.role
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  // Get weather for current location (GPS coordinates)
  async getCurrentLocationWeather(req, res, next) {
    try {
      const { lat, lon } = req.query;
      
      // Debug logging
      console.log('Received coordinates:', { lat, lon, latType: typeof lat, lonType: typeof lon });
      
      // Convert to numbers and validate coordinates
      const latNum = parseFloat(lat);
      const lonNum = parseFloat(lon);
      
      // Debug logging after parsing
      console.log('Parsed coordinates:', { latNum, lonNum, latNumType: typeof latNum, lonNumType: typeof lonNum });
      
      if (!lat || !lon || isNaN(latNum) || isNaN(lonNum) || latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
        console.log('Coordinate validation failed:', { lat, lon, latNum, lonNum, isNaNLat: isNaN(latNum), isNaNLon: isNaN(lonNum) });
        return res.status(400).json({
          error: 'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.'
        });
      }

      // Get fresh data from weather service
      const weatherData = await WeatherService.getWeatherByCoordinates(latNum, lonNum);
      
      // Save to database for history
      await this.saveWeatherToHistory(`${lat},${lon}`, weatherData);
      
      // Format response using view
      const response = WeatherView.formatCurrentWeather(weatherData);
      
      // Add user-specific data
      response.data.user = {
        authenticated: true,
        userId: req.user.userId,
        role: req.user.role
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  // Get weather history for a location
  async getWeatherHistory(req, res, next) {
    try {
      const { location } = req.params;
      const { limit = 10 } = req.query;
      
      // Validate location input
      const validationResult = validateLocation(location);
      if (!validationResult.isValid) {
        return res.status(400).json({
          error: 'Invalid location format',
          details: validationResult.errors
        });
      }



      // Get weather history from database
      const historyData = await Weather.find({ location })
        .sort({ timestamp: -1 })
        .limit(parseInt(limit));
      
      // Format response using view
      const response = WeatherView.formatWeatherHistory(historyData);
      
      // Add user-specific data
      response.data.user = {
        authenticated: true,
        userId: req.user.userId,
        role: req.user.role
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  // Save weather data to database for history
  async saveWeatherToHistory(location, weatherData) {
    try {
      const weatherRecord = new Weather({
        location: location,
        type: 'current',
        data: weatherData,
        timestamp: new Date()
      });
      await weatherRecord.save();
    } catch (error) {
      console.warn('Failed to save weather to history:', error.message);
    }
  }

  // Save forecast data to database
  async saveForecastToHistory(location, forecastData) {
    try {
      const forecastRecord = new Weather({
        location: location,
        type: 'forecast',
        data: forecastData,
        timestamp: new Date()
      });
      await forecastRecord.save();
    } catch (error) {
      console.warn('Failed to save forecast to history:', error.message);
    }
  }

  // Get hourly forecast for a location
  async getHourlyForecast(req, res, next) {
    try {
      const { location } = req.params;
      
      // Check if location is coordinates (lat,lon format)
      const coordMatch = location.match(/^(-?\d+\.?\d*),(-?\d+\.?\d*)$/);
      
      let hourlyData;
      if (coordMatch) {
        // Handle coordinates
        const lat = parseFloat(coordMatch[1]);
        const lon = parseFloat(coordMatch[2]);
        
        // Validate coordinates
        if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
          return res.status(400).json({
            error: 'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.'
          });
        }
        
        // Get hourly forecast by coordinates
        hourlyData = await WeatherService.getHourlyForecastByCoordinates(lat, lon);
      } else {
        // Handle location name
        // Validate location input
        const validationResult = validateLocation(location);
        if (!validationResult.isValid) {
          return res.status(400).json({
            error: 'Invalid location format',
            details: validationResult.errors
          });
        }
        
        // Get hourly forecast by location name
        hourlyData = await WeatherService.getHourlyForecast(location);
      }
      
      // Save to database for history
      await this.saveWeatherToHistory(location, hourlyData);
      
      // Format response using view
      const response = WeatherView.formatHourlyForecast(hourlyData);
      
      // Add user-specific data
      response.data.user = {
        authenticated: true,
        userId: req.user.userId,
        role: req.user.role
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  // Get weather alerts for a location
  async getWeatherAlerts(req, res, next) {
    try {
      const { location } = req.params;
      
      // Check if location is coordinates (lat,lon format)
      const coordMatch = location.match(/^(-?\d+\.?\d*),(-?\d+\.?\d*)$/);
      
      let alertsData;
      if (coordMatch) {
        // Handle coordinates
        const lat = parseFloat(coordMatch[1]);
        const lon = parseFloat(coordMatch[2]);
        
        // Validate coordinates
        if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
          return res.status(400).json({
            error: 'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.'
          });
        }
        
        // Get weather alerts by coordinates
        alertsData = await WeatherService.getWeatherAlertsByCoordinates(lat, lon);
      } else {
        // Handle location name
        // Validate location input
        const validationResult = validateLocation(location);
        if (!validationResult.isValid) {
          return res.status(400).json({
            error: 'Invalid location format',
            details: validationResult.errors
          });
        }
        
        // Get weather alerts by location name
        alertsData = await WeatherService.getWeatherAlerts(location);
      }
      
      // Save to database for history
      await this.saveWeatherToHistory(location, alertsData);
      
      // Format response using view
      const response = WeatherView.formatWeatherAlerts(alertsData);
      
      // Add user-specific data
      response.data.user = {
        authenticated: true,
        userId: req.user.userId,
        role: req.user.role
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

const weatherController = new WeatherController();

module.exports = {
  getCurrentWeather: weatherController.getCurrentWeather.bind(weatherController),
  getForecast: weatherController.getForecast.bind(weatherController),
  getCurrentLocationWeather: weatherController.getCurrentLocationWeather.bind(weatherController),
  getWeatherHistory: weatherController.getWeatherHistory.bind(weatherController),
  getHourlyForecast: weatherController.getHourlyForecast.bind(weatherController),
  getWeatherAlerts: weatherController.getWeatherAlerts.bind(weatherController)
};
