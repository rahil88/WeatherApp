// Utility functions for weather formatting
const formatTemperature = (celsius, unit = 'celsius') => {
  if (unit === 'fahrenheit') {
    return Math.round(celsius * 9/5 + 32);
  }
  return Math.round(celsius);
};

const getWeatherIconUrl = (iconCode) => {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
};

class WeatherView {
  // Format current weather response
  static formatCurrentWeather(weatherData) {
    return {
      success: true,
      data: {
        location: {
          name: weatherData.name,
          country: weatherData.sys.country,
          coordinates: {
            lat: weatherData.coord.lat,
            lon: weatherData.coord.lon
          }
        },
        current: {
          temperature: {
            celsius: formatTemperature(weatherData.main.temp),
            fahrenheit: formatTemperature(weatherData.main.temp, 'fahrenheit'),
            kelvin: Math.round(weatherData.main.temp + 273.15)
          },
          feels_like: {
            celsius: formatTemperature(weatherData.main.feels_like),
            fahrenheit: formatTemperature(weatherData.main.feels_like, 'fahrenheit')
          },
          humidity: weatherData.main.humidity,
          pressure: weatherData.main.pressure,
          visibility: weatherData.visibility,
          weather: {
            main: weatherData.weather[0].main,
            description: weatherData.weather[0].description,
            icon: weatherData.weather[0].icon,
            icon_url: getWeatherIconUrl(weatherData.weather[0].icon)
          },
          wind: {
            speed: weatherData.wind.speed,
            direction: weatherData.wind.deg,
            gust: weatherData.wind.gust
          },
          clouds: weatherData.clouds.all,
          sunrise: new Date(weatherData.sys.sunrise * 1000).toISOString(),
          sunset: new Date(weatherData.sys.sunset * 1000).toISOString()
        },
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format forecast response
  static formatForecast(forecastData) {
    const dailyForecasts = forecastData.list.filter((item, index) => index % 8 === 0);
    
    return {
      success: true,
      data: {
        location: {
          name: forecastData.city.name,
          country: forecastData.city.country,
          coordinates: {
            lat: forecastData.city.coord.lat,
            lon: forecastData.city.coord.lon
          }
        },
        forecast: dailyForecasts.map(day => ({
          date: new Date(day.dt * 1000).toISOString(),
          day: new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'long' }),
          temperature: {
            min: {
              celsius: formatTemperature(day.main.temp_min),
              fahrenheit: formatTemperature(day.main.temp_min, 'fahrenheit')
            },
            max: {
              celsius: formatTemperature(day.main.temp_max),
              fahrenheit: formatTemperature(day.main.temp_max, 'fahrenheit')
            }
          },
          humidity: day.main.humidity,
          pressure: day.main.pressure,
          weather: {
            main: day.weather[0].main,
            description: day.weather[0].description,
            icon: day.weather[0].icon,
            icon_url: getWeatherIconUrl(day.weather[0].icon)
          },
          wind: {
            speed: day.wind.speed,
            direction: day.wind.deg
          },
          clouds: day.clouds.all,
          pop: day.pop // Probability of precipitation
        })),
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format hourly forecast response
  static formatHourlyForecast(forecastData) {
    return {
      success: true,
      data: {
        location: {
          name: forecastData.city.name,
          country: forecastData.city.country,
          coordinates: {
            lat: forecastData.city.coord.lat,
            lon: forecastData.city.coord.lon
          }
        },
        hourly: forecastData.list.map(hour => ({
          time: new Date(hour.dt * 1000).toISOString(),
          hour: new Date(hour.dt * 1000).getHours(),
          temperature: {
            celsius: formatTemperature(hour.main.temp),
            fahrenheit: formatTemperature(hour.main.temp, 'fahrenheit')
          },
          feels_like: {
            celsius: formatTemperature(hour.main.feels_like),
            fahrenheit: formatTemperature(hour.main.feels_like, 'fahrenheit')
          },
          humidity: hour.main.humidity,
          weather: {
            main: hour.weather[0].main,
            description: hour.weather[0].description,
            icon: hour.weather[0].icon,
            icon_url: getWeatherIconUrl(hour.weather[0].icon)
          },
          wind: {
            speed: hour.wind.speed,
            direction: hour.wind.deg
          },
          clouds: hour.clouds.all,
          pop: hour.pop
        })),
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format weather history response
  static formatWeatherHistory(historyData) {
    return {
      success: true,
      data: {
        location: historyData[0]?.location || 'Unknown',
        history: historyData.map(record => ({
          timestamp: record.timestamp,
          type: record.type,
          data: record.data
        })),
        total_records: historyData.length,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Format weather alerts response
  static formatWeatherAlerts(alertsData) {
    return {
      success: true,
      data: {
        location: {
          name: alertsData.city?.name || 'Unknown',
          country: alertsData.city?.country || 'Unknown',
          coordinates: alertsData.city?.coord || { lat: 0, lon: 0 }
        },
        alerts: alertsData.alerts?.map(alert => ({
          sender: alert.sender_name,
          event: alert.event,
          start: new Date(alert.start * 1000).toISOString(),
          end: new Date(alert.end * 1000).toISOString(),
          description: alert.description,
          tags: alert.tags
        })) || [],
        total_alerts: alertsData.alerts?.length || 0,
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
        code: error.code || 'UNKNOWN_ERROR',
        timestamp: new Date().toISOString()
      }
    };
  }
}

module.exports = WeatherView;
