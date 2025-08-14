import React, { useState, useEffect } from 'react';
import { Download, FileText, FileSpreadsheet, FileCode, FileImage, FileType, Calendar, MapPin, Filter } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';
import LocationSearch from './LocationSearch';

const DataExport = () => {
  const [exportFormats, setExportFormats] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [exportType, setExportType] = useState('weather');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [weatherType, setWeatherType] = useState('current');
  const { theme } = useTheme();

  // Load available export formats on component mount
  useEffect(() => {
    loadExportFormats();
  }, []);

  const loadExportFormats = async () => {
    try {
      const response = await api.get('/export/formats');
      setExportFormats(response.data.data.formats);
    } catch (error) {
      console.error('Failed to load export formats:', error);
      setError('Failed to load export formats');
    }
  };

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    setError(null);
  };

  const handleExport = async (format) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let response;

      if (exportType === 'weather') {
        // Export weather data with filters
        const exportData = {
          format,
          ...(selectedLocation && { location: selectedLocation.name }),
          ...(weatherType && { type: weatherType }),
          ...(dateRange.startDate && dateRange.endDate && { dateRange })
        };

        response = await api.post('/export/weather', exportData, {
          responseType: 'blob'
        });
      } else if (exportType === 'current') {
        // Export current weather for specific location
        if (!selectedLocation) {
          throw new Error('Please select a location first');
        }
        response = await api.get(`/export/weather/${selectedLocation.name}?format=${format}`, {
          responseType: 'blob'
        });
      } else if (exportType === 'favorites') {
        // Export user's favorite locations
        response = await api.get(`/export/favorites?format=${format}`, {
          responseType: 'blob'
        });
      }

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Get filename from response headers or generate one
      const contentDisposition = response.headers['content-disposition'];
      let filename = `weather-export-${new Date().toISOString().split('T')[0]}.${format}`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setSuccess(`Data exported successfully as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export failed:', error);
      let errorMessage = 'Export failed';
      
      if (error.response?.data) {
        try {
          const errorData = JSON.parse(await error.response.data.text());
          errorMessage = errorData.error?.message || errorMessage;
        } catch {
          errorMessage = 'Export failed - invalid response';
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getFormatIcon = (format) => {
    switch (format) {
      case 'json':
        return <FileCode className="w-5 h-5" />;
      case 'xml':
        return <FileCode className="w-5 h-5" />;
      case 'csv':
        return <FileSpreadsheet className="w-5 h-5" />;
      case 'pdf':
        return <FileImage className="w-5 h-5" />;
      case 'markdown':
        return <FileType className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="space-y-6">
      <Card className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-blue-500" />
            Data Export
          </CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Export weather data in various formats including JSON, XML, CSV, PDF, and Markdown
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Export Type Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Export Type
            </label>
            <div className="flex gap-2">
              <Button
                variant={exportType === 'weather' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setExportType('weather')}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filtered Weather Data
              </Button>
              <Button
                variant={exportType === 'current' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setExportType('current')}
              >
                <MapPin className="w-4 h-4 mr-2" />
                Current Weather
              </Button>
              <Button
                variant={exportType === 'favorites' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setExportType('favorites')}
              >
                <FileText className="w-4 h-4 mr-2" />
                Favorite Locations
              </Button>
            </div>
          </div>

          {/* Location Selection (for weather and current weather exports) */}
          {(exportType === 'weather' || exportType === 'current') && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Location {exportType === 'current' ? '(Required)' : '(Optional)'}
              </label>
              <LocationSearch 
                onLocationSelect={handleLocationSelect}
                placeholder="Search for a location..."
              />
              {selectedLocation && (
                <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                  <MapPin className="h-4 w-4" />
                  <span>{selectedLocation.name}</span>
                </div>
              )}
            </div>
          )}

          {/* Weather Type Selection (for filtered weather export) */}
          {exportType === 'weather' && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Weather Type
              </label>
              <div className="flex gap-2">
                <Button
                  variant={weatherType === 'current' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setWeatherType('current')}
                >
                  Current Weather
                </Button>
                <Button
                  variant={weatherType === 'forecast' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setWeatherType('forecast')}
                >
                  Forecast Data
                </Button>
              </div>
            </div>
          )}

          {/* Date Range Selection (for filtered weather export) */}
          {exportType === 'weather' && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Date Range (Optional)
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">Start Date</label>
                  <Input
                    type="date"
                    value={dateRange.startDate}
                    onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400">End Date</label>
                  <Input
                    type="date"
                    value={dateRange.endDate}
                    onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Export Formats */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Export Format
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {exportFormats.map((format) => (
                <Button
                  key={format.value}
                  variant="outline"
                  onClick={() => handleExport(format.value)}
                  disabled={isLoading || (exportType === 'current' && !selectedLocation)}
                  className="flex items-center gap-2 h-auto p-3"
                >
                  {getFormatIcon(format.value)}
                  <div className="text-left">
                    <div className="font-medium">{format.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {format.description}
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-4">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                <span className="text-gray-600 dark:text-gray-400">
                  Preparing export...
                </span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-md">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <span className="text-sm font-medium">Error:</span>
                <span className="text-sm">{error}</span>
              </div>
              <Button 
                onClick={clearMessages}
                variant="outline" 
                size="sm" 
                className="mt-2"
              >
                Dismiss
              </Button>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-md">
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                <span className="text-sm font-medium">Success:</span>
                <span className="text-sm">{success}</span>
              </div>
              <Button 
                onClick={clearMessages}
                variant="outline" 
                size="sm" 
                className="mt-2"
              >
                Dismiss
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DataExport;
