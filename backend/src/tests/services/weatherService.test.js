// Weather Service Tests
const WeatherService = require('../../services/weatherService');

// Mock axios
jest.mock('axios');

describe('WeatherService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCurrentWeather', () => {
    it('should return weather data for valid location', async () => {
      const mockWeatherData = {
        name: 'London',
        coord: { lat: 51.5074, lon: -0.1278 },
        weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
        main: { temp: 293.15, feels_like: 292.15, humidity: 70, pressure: 1013 },
        wind: { speed: 3.5, deg: 180 },
        clouds: { all: 40 },
        sys: { country: 'GB', sunrise: 1640995200, sunset: 1641024000 }
      };

      const axios = require('axios');
      axios.get.mockResolvedValue({ data: mockWeatherData });

      const result = await WeatherService.getCurrentWeather('London');

      expect(result).toEqual(mockWeatherData);
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/weather'),
        expect.objectContaining({
          params: expect.objectContaining({
            q: 'London',
            appid: expect.any(String),
            units: 'metric'
          })
        })
      );
    });

    it('should throw error for invalid location', async () => {
      const axios = require('axios');
      axios.get.mockRejectedValue({
        response: { status: 404 }
      });

      await expect(WeatherService.getCurrentWeather('InvalidLocation'))
        .rejects
        .toThrow('Location \'InvalidLocation\' not found');
    });
  });

  describe('getForecast', () => {
    it('should return forecast data for valid location', async () => {
      const mockForecastData = {
        city: { name: 'London', country: 'GB', coord: { lat: 51.5074, lon: -0.1278 } },
        list: [
          {
            dt: 1640995200,
            main: { temp: 293.15, temp_min: 290.15, temp_max: 295.15, humidity: 70 },
            weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
            wind: { speed: 3.5, deg: 180 },
            clouds: { all: 40 }
          }
        ]
      };

      const axios = require('axios');
      axios.get.mockResolvedValue({ data: mockForecastData });

      const result = await WeatherService.getForecast('London');

      expect(result).toEqual(mockForecastData);
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/forecast'),
        expect.objectContaining({
          params: expect.objectContaining({
            q: 'London',
            appid: expect.any(String),
            units: 'metric',
            cnt: 40
          })
        })
      );
    });
  });

  describe('getWeatherByCoordinates', () => {
    it('should return weather data for valid coordinates', async () => {
      const mockWeatherData = {
        name: 'London',
        coord: { lat: 51.5074, lon: -0.1278 },
        weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
        main: { temp: 293.15, feels_like: 292.15, humidity: 70, pressure: 1013 },
        wind: { speed: 3.5, deg: 180 },
        clouds: { all: 40 },
        sys: { country: 'GB', sunrise: 1640995200, sunset: 1641024000 }
      };

      const axios = require('axios');
      axios.get.mockResolvedValue({ data: mockWeatherData });

      const result = await WeatherService.getWeatherByCoordinates(51.5074, -0.1278);

      expect(result).toEqual(mockWeatherData);
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/weather'),
        expect.objectContaining({
          params: expect.objectContaining({
            lat: 51.5074,
            lon: -0.1278,
            appid: expect.any(String),
            units: 'metric'
          })
        })
      );
    });
  });
});
