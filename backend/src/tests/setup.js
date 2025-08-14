// Test setup file for Jest

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = 3001;
process.env.WEATHER_API_KEY = 'test_api_key';

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Global test timeout
jest.setTimeout(10000);

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});

// Global test utilities
global.testUtils = {
  // Mock weather data
  mockWeatherData: {
    name: 'London',
    coord: { lat: 51.5074, lon: -0.1278 },
    weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
    main: { temp: 293.15, feels_like: 292.15, humidity: 70, pressure: 1013 },
    wind: { speed: 3.5, deg: 180 },
    clouds: { all: 40 },
    sys: { country: 'GB', sunrise: 1640995200, sunset: 1641024000 }
  },

  // Mock forecast data
  mockForecastData: {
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
  },

  // Mock location data
  mockLocationData: {
    name: 'London',
    display_name: 'London, Greater London, England, United Kingdom',
    lat: 51.5074,
    lon: -0.1278,
    country: 'United Kingdom',
    state: 'England',
    city: 'London',
    type: 'city'
  }
};
