const GeocodingService = require('../services/geocodingService');
const Location = require('../models/locationSchema');
const LocationView = require('../views/locationView');
const { validateSearchQuery } = require('../utils/validators');

class LocationController {
  // Search for locations based on query
  async searchLocations(req, res, next) {
    try {
      const { query } = req.params;
      
      // Validate search query
      const validationResult = validateSearchQuery(query);
      if (!validationResult.isValid) {
        return res.status(400).json({
          error: 'Invalid search query',
          details: validationResult.errors
        });
      }

      // Get fresh data from geocoding service
      const locations = await GeocodingService.searchLocations(query);
      
      // Save search query to database for analytics (optional)
      try {
        await this.saveSearchQuery(query, locations.results.length);
      } catch (error) {
        console.warn('Failed to save search query:', error.message);
      }
      
      // Format response using view
      const response = LocationView.formatLocationSearch(locations);
      
      // Add user-specific data
      response.data.user = {
        authenticated: !!req.user,
        userId: req.user?.userId || null,
        role: req.user?.role || null
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  // Get location details by coordinates
  async getLocationByCoordinates(req, res, next) {
    try {
      const { lat, lon } = req.params;
      
      // Debug logging
      console.log('Location controller received coordinates:', { lat, lon, latType: typeof lat, lonType: typeof lon });
      
      // Convert to numbers and validate coordinates
      const latNum = parseFloat(lat);
      const lonNum = parseFloat(lon);
      
      // Debug logging after parsing
      console.log('Location controller parsed coordinates:', { latNum, lonNum, latNumType: typeof latNum, lonNumType: typeof lonNum });
      
      if (!lat || !lon || isNaN(latNum) || isNaN(lonNum) || latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
        console.log('Location controller coordinate validation failed:', { lat, lon, latNum, lonNum, isNaNLat: isNaN(latNum), isNaNLon: isNaN(lonNum) });
        return res.status(400).json({
          error: 'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.'
        });
      }

      // Get fresh data from geocoding service
      const locationData = await GeocodingService.getLocationByCoordinates(latNum, lonNum);
      
      // Save location to database for history (optional)
      try {
        await this.saveLocationToHistory(locationData);
      } catch (error) {
        console.warn('Failed to save location to history:', error.message);
      }
      
      // Format response using view
      const response = LocationView.formatLocationDetails(locationData);
      
      // Add user-specific data
      response.data.user = {
        authenticated: !!req.user,
        userId: req.user?.userId || null,
        role: req.user?.role || null
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  // Get weather by coordinates (combines location and weather)
  async getWeatherByCoordinates(req, res, next) {
    try {
      const { lat, lon } = req.params;
      
      // Convert to numbers and validate coordinates
      const latNum = parseFloat(lat);
      const lonNum = parseFloat(lon);
      
      if (!lat || !lon || isNaN(latNum) || isNaN(lonNum) || latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
        return res.status(400).json({
          error: 'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.'
        });
      }

      // Get both location and weather data
      const [locationData, weatherData] = await Promise.all([
        GeocodingService.getLocationByCoordinates(latNum, lonNum),
        require('../services/weatherService').getWeatherByCoordinates(latNum, lonNum)
      ]);
      
      // Save location to database for history (optional)
      try {
        await this.saveLocationToHistory(locationData);
      } catch (error) {
        console.warn('Failed to save location to history:', error.message);
      }
      
      // Format combined response
      const response = LocationView.formatLocationWithWeather(locationData, weatherData);
      
      // Add user-specific data
      response.data.user = {
        authenticated: !!req.user,
        userId: req.user?.userId || null,
        role: req.user?.role || null
      };
      
      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  // Save search query to database for analytics
  async saveSearchQuery(query, resultCount) {
    try {
      const searchRecord = new Location({
        type: 'search',
        query: query,
        resultCount: resultCount,
        timestamp: new Date()
      });
      await searchRecord.save();
    } catch (error) {
      console.warn('Failed to save search query:', error.message);
    }
  }

  // Save location to database for history
  async saveLocationToHistory(locationData) {
    try {
      const locationRecord = new Location({
        type: 'location',
        name: locationData.name,
        displayName: locationData.display_name,
        coordinates: {
          lat: locationData.lat,
          lon: locationData.lon
        },
        country: locationData.country,
        state: locationData.state,
        city: locationData.city,
        timestamp: new Date()
      });
      await locationRecord.save();
    } catch (error) {
      console.warn('Failed to save location to history:', error.message);
    }
  }




}

module.exports = new LocationController();
