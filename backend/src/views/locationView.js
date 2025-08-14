// Utility function for location name formatting
const formatLocationName = (location) => {
  const parts = [];
  
  if (location.name) parts.push(location.name);
  if (location.city && location.city !== location.name) parts.push(location.city);
  if (location.state) parts.push(location.state);
  if (location.country) parts.push(location.country);
  
  return parts.join(', ');
};

class LocationView {
  // Format location search response
  static formatLocationSearch(locations) {
    return {
      success: true,
      data: {
        query: locations.query,
        results: locations.results.map(location => ({
          name: location.name,
          display_name: formatLocationName(location),
          coordinates: {
            lat: location.lat,
            lon: location.lon
          },
          country: location.country,
          state: location.state,
          type: location.type,
          importance: location.importance
        })),
        total_results: locations.results.length,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format location details response
  static formatLocationDetails(locationData) {
    return {
      success: true,
      data: {
        location: {
          name: locationData.name,
          display_name: formatLocationName(locationData),
          coordinates: {
            lat: locationData.lat,
            lon: locationData.lon
          },
          country: locationData.country,
          state: locationData.state,
          city: locationData.city,
          postcode: locationData.postcode,
          type: locationData.type
        },
        timezone: locationData.timezone ? {
          name: locationData.timezone.name,
          offset: locationData.timezone.offset,
          current_time: locationData.timezone.current_time
        } : null,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format location with weather response
  static formatLocationWithWeather(locationData, weatherData) {
    return {
      success: true,
      data: {
        location: {
          name: locationData.name,
          display_name: formatLocationName(locationData),
          coordinates: {
            lat: locationData.lat,
            lon: locationData.lon
          },
          country: locationData.country,
          state: locationData.state,
          city: locationData.city,
          postcode: locationData.postcode
        },
        weather: {
          current: weatherData.current,
          forecast: weatherData.forecast
        },
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format coordinates validation response
  static formatCoordinatesValidation(coordinates, isValid) {
    return {
      success: true,
      data: {
        coordinates: {
          lat: coordinates.lat,
          lon: coordinates.lon
        },
        validation: {
          is_valid: isValid,
          message: isValid ? 'Coordinates are valid' : 'Invalid coordinates format'
        },
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format error response
  static formatError(error) {
    return {
      success: false,
      error: {
        message: error.message,
        code: error.code || 'LOCATION_ERROR',
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format location suggestions response
  static formatLocationSuggestions(suggestions) {
    return {
      success: true,
      data: {
        suggestions: suggestions.map(suggestion => ({
          text: suggestion.text,
          value: suggestion.value,
          type: suggestion.type,
          coordinates: suggestion.coordinates
        })),
        timestamp: new Date().toISOString()
      }
    };
  }
}

module.exports = LocationView;
