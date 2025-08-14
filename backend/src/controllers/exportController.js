const ExportService = require('../services/exportService');
const Weather = require('../models/weatherSchema');
const Location = require('../models/locationSchema');
const User = require('../models/userSchema');

class ExportController {
  // Export weather data in specified format
  async exportWeatherData(req, res, next) {
    try {
      const { format, location, dateRange, type } = req.body;
      const userId = req.user.userId;

      // Validate format
      const validFormats = ['json', 'xml', 'csv', 'pdf', 'markdown'];
      if (!validFormats.includes(format)) {
        return res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: `Invalid format. Supported formats: ${validFormats.join(', ')}`,
            timestamp: new Date().toISOString()
          }
        });
      }

      // Build query based on parameters
      let query = {};
      
      if (location) {
        query.location = location;
      }
      
      if (type) {
        query.type = type;
      }
      
      if (dateRange) {
        const { startDate, endDate } = dateRange;
        if (startDate && endDate) {
          query.timestamp = {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
          };
        }
      }

      // Get weather data from database
      const weatherData = await Weather.find(query)
        .sort({ timestamp: -1 })
        .limit(1000); // Limit to prevent memory issues

      if (weatherData.length === 0) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'No weather data found for the specified criteria',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Extract the actual weather data from the database records
      const exportData = weatherData.map(record => ({
        ...record.data,
        location: record.location,
        type: record.type,
        timestamp: record.timestamp
      }));

      // Generate filename
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `weather-export-${timestamp}`;

      // Export data in requested format
      let exportResult;
      switch (format) {
        case 'json':
          exportResult = await ExportService.exportToJSON(exportData, filename);
          break;
        case 'xml':
          exportResult = await ExportService.exportToXML(exportData, filename);
          break;
        case 'csv':
          exportResult = await ExportService.exportToCSV(exportData, filename);
          break;
        case 'pdf':
          exportResult = await ExportService.exportToPDF(exportData, filename);
          break;
        case 'markdown':
          exportResult = await ExportService.exportToMarkdown(exportData, filename);
          break;
        default:
          throw new Error(`Unsupported format: ${format}`);
      }

      // Get file buffer for download
      const fileBuffer = await ExportService.getFileBuffer(exportResult.filePath);

      // Set response headers for file download
      res.setHeader('Content-Type', exportResult.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`);
      res.setHeader('Content-Length', fileBuffer.length);

      // Send file
      res.send(fileBuffer);

      // Clean up file after sending
      setTimeout(() => {
        ExportService.cleanupFile(exportResult.filePath);
      }, 5000);

    } catch (error) {
      next(error);
    }
  }

  // Export current weather data for a location
  async exportCurrentWeather(req, res, next) {
    try {
      const { location } = req.params;
      const { format } = req.query;
      const userId = req.user.userId;

      // Validate format
      const validFormats = ['json', 'xml', 'csv', 'pdf', 'markdown'];
      if (!validFormats.includes(format)) {
        return res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: `Invalid format. Supported formats: ${validFormats.join(', ')}`,
            timestamp: new Date().toISOString()
          }
        });
      }

      // Get latest weather data for location
      const weatherData = await Weather.findOne({ 
        location: location,
        type: 'current'
      }).sort({ timestamp: -1 });

      if (!weatherData) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'No weather data found for this location',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Prepare export data with location info
      const exportData = {
        ...weatherData.data,
        location: weatherData.location,
        type: weatherData.type,
        timestamp: weatherData.timestamp
      };

      // Generate filename
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `current-weather-${location.replace(/[^a-zA-Z0-9]/g, '-')}-${timestamp}`;

      // Export data in requested format
      let exportResult;
      switch (format) {
        case 'json':
          exportResult = await ExportService.exportToJSON(exportData, filename);
          break;
        case 'xml':
          exportResult = await ExportService.exportToXML(exportData, filename);
          break;
        case 'csv':
          exportResult = await ExportService.exportToCSV(exportData, filename);
          break;
        case 'pdf':
          exportResult = await ExportService.exportToPDF(exportData, filename);
          break;
        case 'markdown':
          exportResult = await ExportService.exportToMarkdown(exportData, filename);
          break;
        default:
          throw new Error(`Unsupported format: ${format}`);
      }

      // Get file buffer for download
      const fileBuffer = await ExportService.getFileBuffer(exportResult.filePath);

      // Set response headers for file download
      res.setHeader('Content-Type', exportResult.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`);
      res.setHeader('Content-Length', fileBuffer.length);

      // Send file
      res.send(fileBuffer);

      // Clean up file after sending
      setTimeout(() => {
        ExportService.cleanupFile(exportResult.filePath);
      }, 5000);

    } catch (error) {
      next(error);
    }
  }

  // Export user's favorite locations
  async exportFavorites(req, res, next) {
    try {
      const { format } = req.query;
      const userId = req.user.userId;

      // Validate format
      const validFormats = ['json', 'xml', 'csv', 'pdf', 'markdown'];
      if (!validFormats.includes(format)) {
        return res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: `Invalid format. Supported formats: ${validFormats.join(', ')}`,
            timestamp: new Date().toISOString()
          }
        });
      }

      // Get user's favorite locations
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'User not found',
            timestamp: new Date().toISOString()
          }
        });
      }

      if (user.favorites.length === 0) {
        return res.status(404).json({
          success: false,
          error: {
            type: 'NOT_FOUND_ERROR',
            message: 'No favorite locations found',
            timestamp: new Date().toISOString()
          }
        });
      }

      // Generate filename
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `favorites-${userId}-${timestamp}`;

      // Export data in requested format
      let exportResult;
      switch (format) {
        case 'json':
          exportResult = await ExportService.exportToJSON(user.favorites, filename);
          break;
        case 'xml':
          exportResult = await ExportService.exportToXML(user.favorites, filename);
          break;
        case 'csv':
          exportResult = await ExportService.exportToCSV(user.favorites, filename);
          break;
        case 'pdf':
          exportResult = await ExportService.exportToPDF(user.favorites, filename);
          break;
        case 'markdown':
          exportResult = await ExportService.exportToMarkdown(user.favorites, filename);
          break;
        default:
          throw new Error(`Unsupported format: ${format}`);
      }

      // Get file buffer for download
      const fileBuffer = await ExportService.getFileBuffer(exportResult.filePath);

      // Set response headers for file download
      res.setHeader('Content-Type', exportResult.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`);
      res.setHeader('Content-Length', fileBuffer.length);

      // Send file
      res.send(fileBuffer);

      // Clean up file after sending
      setTimeout(() => {
        ExportService.cleanupFile(exportResult.filePath);
      }, 5000);

    } catch (error) {
      next(error);
    }
  }

  // Get available export formats
  async getExportFormats(req, res, next) {
    try {
      res.json({
        success: true,
        data: {
          formats: [
            {
              name: 'JSON',
              value: 'json',
              description: 'JavaScript Object Notation format',
              contentType: 'application/json'
            },
            {
              name: 'XML',
              value: 'xml',
              description: 'Extensible Markup Language format',
              contentType: 'application/xml'
            },
            {
              name: 'CSV',
              value: 'csv',
              description: 'Comma-Separated Values format',
              contentType: 'text/csv'
            },
            {
              name: 'PDF',
              value: 'pdf',
              description: 'Portable Document Format',
              contentType: 'application/pdf'
            },
            {
              name: 'Markdown',
              value: 'markdown',
              description: 'Markdown text format',
              contentType: 'text/markdown'
            }
          ]
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ExportController();
