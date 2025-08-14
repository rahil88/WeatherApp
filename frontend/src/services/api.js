import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000/api/v1'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: (userData) => api.post('/users/register', userData),
  login: (credentials) => api.post('/users/login', credentials),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
}

// Weather API
export const weatherAPI = {
  getCurrentWeather: (location) => api.get(`/weather/current/${location}`),
  getForecast: (location) => api.get(`/weather/forecast/${location}`),
  getCurrentLocationWeather: (lat, lon) => 
    api.get(`/weather/current-location?lat=${lat}&lon=${lon}`),
  getHourlyForecast: (location) => api.get(`/weather/hourly/${location}`),
  getWeatherAlerts: (location) => api.get(`/weather/alerts/${location}`),
  getWeatherHistory: (location) => api.get(`/weather/history/${location}`),
}

// Location API
export const locationAPI = {
  searchLocations: (query) => api.get(`/location/search/${query}`),
  getLocationByCoordinates: (lat, lon) => 
    api.get(`/location/coordinates/${lat}/${lon}`),
  getWeatherByCoordinates: (lat, lon) => 
    api.get(`/location/weather/${lat}/${lon}`),

}

// User Favorites API
export const favoritesAPI = {
  getFavorites: () => api.get('/users/favorites'),
  addFavorite: (location, name, coordinates = null) => api.post('/users/favorites', { location, name, coordinates }),
  removeFavorite: (location) => api.delete(`/users/favorites/${location}`),
}

export default api
