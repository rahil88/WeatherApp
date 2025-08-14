const aiService = require('../../src/services/aiService');
const weatherService = require('../../src/services/weatherService');

// Mock the weather service
jest.mock('../../src/services/weatherService');

describe('AI Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('processWeatherQuery', () => {
    it('should process a weather query successfully', async () => {
      // Mock weather data
      const mockWeatherData = {
        main: {
          temp: 22,
          feels_like: 24,
          humidity: 65,
          pressure: 1013
        },
        weather: [{ description: 'partly cloudy' }],
        wind: { speed: 5 },
        visibility: 10000
      };

      const mockForecastData = {
        list: [
          {
            dt: Date.now() / 1000,
            main: { temp: 22, humidity: 65 },
            weather: [{ description: 'partly cloudy' }],
            wind: { speed: 5 }
          }
        ]
      };

      weatherService.getCurrentWeather.mockResolvedValue(mockWeatherData);
      weatherService.getWeatherForecast.mockResolvedValue(mockForecastData);

      const query = "What's the weather like for a picnic today?";
      const location = { lat: 40.7128, lng: -74.0060, name: 'New York' };
      const units = 'metric';

      const result = await aiService.processWeatherQuery(query, location, units);

      expect(result.success).toBe(true);
      expect(result.query).toBe(query);
      expect(result.response).toBeDefined();
      expect(result.weatherData).toEqual(mockWeatherData);
      expect(result.timestamp).toBeDefined();
    });

    it('should handle errors gracefully', async () => {
      weatherService.getCurrentWeather.mockRejectedValue(new Error('Weather API error'));

      const query = "What's the weather like?";
      const location = { lat: 40.7128, lng: -74.0060 };

      const result = await aiService.processWeatherQuery(query, location);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Unable to process weather query');
    });
  });

  describe('prepareWeatherContext', () => {
    it('should format weather context correctly for metric units', () => {
      const currentWeather = {
        main: { temp: 22, feels_like: 24, humidity: 65, pressure: 1013 },
        weather: [{ description: 'partly cloudy' }],
        wind: { speed: 5 },
        visibility: 10000
      };

      const forecast = {
        list: [
          {
            dt: Date.now() / 1000,
            main: { temp: 22, humidity: 65 },
            weather: [{ description: 'partly cloudy' }],
            wind: { speed: 5 }
          }
        ]
      };

      const context = aiService.prepareWeatherContext(currentWeather, forecast, 'metric');

      expect(context.current.temperature).toBe('22°C');
      expect(context.current.feels_like).toBe('24°C');
      expect(context.current.humidity).toBe('65%');
      expect(context.current.description).toBe('partly cloudy');
      expect(context.current.wind_speed).toBe('5m/s');
      expect(context.current.visibility).toBe('10km');
      expect(context.current.pressure).toBe('1013hPa');
    });

    it('should format weather context correctly for imperial units', () => {
      const currentWeather = {
        main: { temp: 72, feels_like: 75, humidity: 65, pressure: 1013 },
        weather: [{ description: 'partly cloudy' }],
        wind: { speed: 10 },
        visibility: 10000
      };

      const forecast = {
        list: [
          {
            dt: Date.now() / 1000,
            main: { temp: 72, humidity: 65 },
            weather: [{ description: 'partly cloudy' }],
            wind: { speed: 10 }
          }
        ]
      };

      const context = aiService.prepareWeatherContext(currentWeather, forecast, 'imperial');

      expect(context.current.temperature).toBe('72°F');
      expect(context.current.feels_like).toBe('75°F');
      expect(context.current.wind_speed).toBe('10mph');
    });
  });
});
