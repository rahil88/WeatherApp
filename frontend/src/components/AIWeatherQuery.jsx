import React, { useState, useEffect } from 'react';
import { Send, Bot, Loader2, Sparkles, MapPin } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';
import LocationSearch from './LocationSearch';

const AIWeatherQuery = ({ location, units = 'metric', onLocationSelect }) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(location);
  const { theme } = useTheme();

  // Update selectedLocation when location prop changes
  useEffect(() => {
    if (location && location.lat && location.lng) {
      setSelectedLocation(location);
    }
  }, [location]);

  // Example queries for quick access
  const exampleQueries = [
    "What's the weather like for a picnic today?",
    "Should I bring an umbrella?",
    "Is it good weather for running?",
    "What activities would be good today?",
    "Will it rain tomorrow?",
    "Is it safe to drive today?"
  ];

  // Check if location has valid coordinates
  const hasValidCoordinates = () => {
    if (!selectedLocation) return false;
    const lat = parseFloat(selectedLocation.lat);
    const lng = parseFloat(selectedLocation.lng);
    return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  };

  // Handle location selection from search
  const handleLocationSelect = (newLocation) => {
    setSelectedLocation(newLocation);
    setError(null); // Clear any previous errors
    if (onLocationSelect) {
      onLocationSelect(newLocation);
    }
  };

  // Get current location using GPS
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const currentLocation = {
            lat: latitude,
            lng: longitude,
            name: 'Current Location'
          };
          setSelectedLocation(currentLocation);
          setError(null); // Clear any previous errors
          if (onLocationSelect) {
            onLocationSelect(currentLocation);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          setError('Unable to get your current location');
        }
      );
    } else {
      setError('Geolocation is not supported by this browser');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim() || !selectedLocation) return;

    // Validate location coordinates
    const lat = parseFloat(selectedLocation.lat);
    const lng = parseFloat(selectedLocation.lng);
    
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setError('Invalid location coordinates. Please select a valid location first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await api.post('/ai/weather-query', {
        query: query.trim(),
        location: {
          lat: lat,
          lng: lng,
          name: selectedLocation.name
        },
        units
      });

      setResponse(result.data.data);
    } catch (err) {
      // Handle validation errors (array) or other errors (string)
      const errorData = err.response?.data;
      let errorMessage = 'Failed to get AI response';
      
      if (errorData?.error?.details && Array.isArray(errorData.error.details)) {
        // Validation errors from middleware - show first error
        errorMessage = errorData.error.details[0]?.msg || errorMessage;
      } else if (errorData?.errors && Array.isArray(errorData.errors)) {
        // Validation errors - show first error
        errorMessage = errorData.errors[0]?.msg || errorMessage;
      } else if (errorData?.error?.message) {
        // Error message from middleware
        errorMessage = errorData.error.message;
      } else if (errorData?.error) {
        // Single error message
        errorMessage = errorData.error;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExampleClick = (exampleQuery) => {
    setQuery(exampleQuery);
  };

  const clearResponse = () => {
    setResponse(null);
    setError(null);
    setQuery('');
  };

  return (
    <div className="space-y-4">
      <Card className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-blue-500" />
            AI Weather Assistant
          </CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Ask me anything about the weather in natural language
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Location Selection */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Select Location</span>
            </div>
            
            <LocationSearch 
              onLocationSelect={handleLocationSelect}
              placeholder="Search for a location..."
            />
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={getCurrentLocation}
                className="text-xs"
              >
                <MapPin className="h-3 w-3 mr-1" />
                Use Current Location
              </Button>
              
              {selectedLocation && hasValidCoordinates() && (
                <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                  <MapPin className="h-3 w-3" />
                  <span>{selectedLocation.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Location Validation Warning */}
          {!hasValidCoordinates() && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-md">
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                ⚠️ Please select a valid location first to use the AI Weather Assistant.
              </p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              type="text"
              placeholder="e.g., What's the weather like for a picnic today?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isLoading || !hasValidCoordinates()}
              className="flex-1"
            />
            <Button 
              type="submit" 
              disabled={isLoading || !query.trim() || !hasValidCoordinates()}
              className="px-4"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </form>

          {/* Example Queries */}
          <div className="space-y-2">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Try these examples:
            </p>
            <div className="flex flex-wrap gap-2">
              {exampleQueries.map((example, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(example)}
                  className="text-xs px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <CardContent className="flex items-center justify-center py-8">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              <span className="text-gray-600 dark:text-gray-400">
                AI is analyzing your weather query...
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {error && (
        <Card className={`${theme === 'dark' ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-200'}`}>
          <CardContent className="py-4">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <span className="text-sm font-medium">Error:</span>
              <span className="text-sm">{error}</span>
            </div>
            <Button 
              onClick={clearResponse}
              variant="outline" 
              size="sm" 
              className="mt-2"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* AI Response */}
      {response && (
        <Card className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              AI Response
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Your question: "{response.query}"
            </p>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                {response.response}
              </p>
            </div>
            
            {/* Weather Data Summary */}
            {response.weatherData && (
              <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Current weather data used for analysis:
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Temperature:</span>
                    <span className="ml-1 font-medium">
                      {response.weatherData.main.temp}°{units === 'metric' ? 'C' : 'F'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Conditions:</span>
                    <span className="ml-1 font-medium capitalize">
                      {response.weatherData.weather[0].description}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Humidity:</span>
                    <span className="ml-1 font-medium">
                      {response.weatherData.main.humidity}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Wind:</span>
                    <span className="ml-1 font-medium">
                      {response.weatherData.wind.speed} {units === 'metric' ? 'm/s' : 'mph'}
                    </span>
                  </div>
                </div>
              </div>
            )}
            
            <Button 
              onClick={clearResponse}
              variant="outline" 
              size="sm" 
              className="mt-4"
            >
              Ask Another Question
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIWeatherQuery;
