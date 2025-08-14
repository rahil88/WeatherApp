const aiService = require('../services/aiService');
const { validationResult } = require('express-validator');

class AIController {
  /**
   * Process natural language weather query
   * POST /api/ai/weather-query
   */
  async processWeatherQuery(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { query, location, units = 'metric' } = req.body;

      // Validate required fields
      if (!query || !location) {
        return res.status(400).json({
          success: false,
          error: 'Query and location are required'
        });
      }

      // Validate location has coordinates
      if (!location.lat || !location.lng) {
        return res.status(400).json({
          success: false,
          error: 'Location must include latitude and longitude'
        });
      }

      // Process the query with AI
      const result = await aiService.processWeatherQuery(query, location, units);

      if (!result.success) {
        return res.status(500).json(result);
      }

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('AI Controller Error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Get AI-powered weather summary
   * GET /api/ai/weather-summary
   */
  async getWeatherSummary(req, res) {
    try {
      const { lat, lng, units = 'metric' } = req.query;

      // Validate coordinates
      if (!lat || !lng) {
        return res.status(400).json({
          success: false,
          error: 'Latitude and longitude are required'
        });
      }

      const location = { lat: parseFloat(lat), lng: parseFloat(lng) };
      
      // Get AI weather summary
      const result = await aiService.getWeatherSummary(location, units);

      if (!result.success) {
        return res.status(500).json(result);
      }

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('AI Summary Controller Error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Get AI suggestions for weather-based activities
   * GET /api/ai/activity-suggestions
   */
  async getActivitySuggestions(req, res) {
    try {
      const { lat, lng, units = 'metric' } = req.query;

      // Validate coordinates
      if (!lat || !lng) {
        return res.status(400).json({
          success: false,
          error: 'Latitude and longitude are required'
        });
      }

      const location = { lat: parseFloat(lat), lng: parseFloat(lng) };
      
      // Create a query for activity suggestions
      const query = "What activities would be good to do today based on the weather?";
      
      // Process with AI
      const result = await aiService.processWeatherQuery(query, location, units);

      if (!result.success) {
        return res.status(500).json(result);
      }

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('AI Activity Suggestions Error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
      });
    }
  }
}

module.exports = new AIController();
