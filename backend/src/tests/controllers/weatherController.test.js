// Weather Controller Tests
const request = require('supertest');
const app = require('../../server');

describe('Weather Controller', () => {
  describe('GET /api/v1/weather/current/:location', () => {
    it('should return current weather for a valid location', async () => {
      const response = await request(app)
        .get('/api/v1/weather/current/London')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('location');
      expect(response.body.data).toHaveProperty('current');
    });

    it('should return 400 for invalid location', async () => {
      const response = await request(app)
        .get('/api/v1/weather/current/')
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/v1/weather/forecast/:location', () => {
    it('should return 5-day forecast for a valid location', async () => {
      const response = await request(app)
        .get('/api/v1/weather/forecast/New York')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('forecast');
      expect(Array.isArray(response.body.data.forecast)).toBe(true);
    });
  });

  describe('GET /api/v1/weather/current-location', () => {
    it('should return weather for valid coordinates', async () => {
      const response = await request(app)
        .get('/api/v1/weather/current-location?lat=40.7128&lon=-74.0060')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
    });

    it('should return 400 for invalid coordinates', async () => {
      const response = await request(app)
        .get('/api/v1/weather/current-location?lat=invalid&lon=invalid')
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });
  });
});
