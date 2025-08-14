// Weather Integration Tests
const request = require('supertest');
const app = require('../../server');

describe('Weather API Integration Tests', () => {
  describe('Weather Endpoints', () => {
    it('should get current weather for London', async () => {
      const response = await request(app)
        .get('/api/v1/weather/current/London')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('location');
      expect(response.body.data).toHaveProperty('current');
      expect(response.body.data.current).toHaveProperty('temperature');
      expect(response.body.data.current).toHaveProperty('weather');
    });

    it('should get 5-day forecast for New York', async () => {
      const response = await request(app)
        .get('/api/v1/weather/forecast/New York')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('forecast');
      expect(Array.isArray(response.body.data.forecast)).toBe(true);
      expect(response.body.data.forecast.length).toBeGreaterThan(0);
    });

    it('should get weather by coordinates', async () => {
      const response = await request(app)
        .get('/api/v1/weather/current-location?lat=40.7128&lon=-74.0060')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('location');
      expect(response.body.data).toHaveProperty('current');
    });
  });

  describe('Location Endpoints', () => {
    it('should search for locations', async () => {
      const response = await request(app)
        .get('/api/v1/location/search/London')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('results');
      expect(Array.isArray(response.body.data.results)).toBe(true);
    });

    it('should get location by coordinates', async () => {
      const response = await request(app)
        .get('/api/v1/location/coordinates/40.7128/-74.0060')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('location');
    });
  });

  describe('Error Handling', () => {
    it('should return 400 for invalid location', async () => {
      const response = await request(app)
        .get('/api/v1/weather/current/')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid coordinates', async () => {
      const response = await request(app)
        .get('/api/v1/weather/current-location?lat=invalid&lon=invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent route', async () => {
      const response = await request(app)
        .get('/api/v1/nonexistent')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('API Info', () => {
    it('should return API information', async () => {
      const response = await request(app)
        .get('/api/v1/')
        .expect(200);

      expect(response.body).toHaveProperty('name');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('endpoints');
    });

    it('should return health check', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
    });
  });
});
