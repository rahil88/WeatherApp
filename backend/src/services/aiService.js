const OpenAI = require('openai');
const weatherService = require('./weatherService');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

class AIService {
  constructor() {
    this.model = 'gpt-3.5-turbo';
  }

  /**
   * Process natural language weather query and provide AI-powered response
   * @param {string} query - Natural language query from user
   * @param {Object} location - Location object with lat/lng
   * @param {string} units - Temperature units (metric/imperial)
   * @returns {Object} AI response with weather analysis and recommendations
   */
  async processWeatherQuery(query, location, units = 'metric') {
    try {
      // Get current weather data for the location using coordinates
      const weatherData = await weatherService.getWeatherByCoordinates(location.lat, location.lng, units);
      
      // Get 5-day forecast for better context using coordinates
      const forecastData = await weatherService.getForecastByCoordinates(location.lat, location.lng, units);
      
      // Prepare context for AI
      const weatherContext = this.prepareWeatherContext(weatherData, forecastData, units);
      
      // Create AI prompt
      const prompt = this.createWeatherPrompt(query, weatherContext, location);
      
      // Get AI response
      const aiResponse = await this.getAIResponse(prompt);
      
      return {
        success: true,
        query: query,
        response: aiResponse,
        weatherData: weatherData,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      console.error('AI Service Error:', error);
      return {
        success: false,
        error: 'Unable to process weather query',
        message: error.message
      };
    }
  }

  /**
   * Prepare weather context for AI analysis
   */
  prepareWeatherContext(currentWeather, forecast, units) {
    const tempUnit = units === 'metric' ? '°C' : '°F';
    const speedUnit = units === 'metric' ? 'm/s' : 'mph';
    
    return {
      current: {
        temperature: `${currentWeather.main.temp}${tempUnit}`,
        feels_like: `${currentWeather.main.feels_like}${tempUnit}`,
        humidity: `${currentWeather.main.humidity}%`,
        description: currentWeather.weather[0].description,
        wind_speed: `${currentWeather.wind.speed}${speedUnit}`,
        visibility: `${currentWeather.visibility / 1000}km`,
        pressure: `${currentWeather.main.pressure}hPa`
      },
      forecast: forecast.list.slice(0, 8).map(item => ({
        time: new Date(item.dt * 1000).toLocaleString(),
        temperature: `${item.main.temp}${tempUnit}`,
        description: item.weather[0].description,
        humidity: `${item.main.humidity}%`,
        wind_speed: `${item.wind.speed}${speedUnit}`
      }))
    };
  }

  /**
   * Create AI prompt for weather analysis
   */
  createWeatherPrompt(query, weatherContext, location) {
    return `You are a helpful weather assistant. A user is asking about weather conditions for their location.

User Query: "${query}"

Location: ${location.name || `${location.lat}, ${location.lng}`}

Current Weather:
- Temperature: ${weatherContext.current.temperature}
- Feels like: ${weatherContext.current.feels_like}
- Conditions: ${weatherContext.current.description}
- Humidity: ${weatherContext.current.humidity}
- Wind Speed: ${weatherContext.current.wind_speed}
- Visibility: ${weatherContext.current.visibility}
- Pressure: ${weatherContext.current.pressure}

Next 24 hours forecast:
${weatherContext.forecast.map(item => 
  `- ${item.time}: ${item.temperature}, ${item.description}, ${item.humidity} humidity, ${item.wind_speed} wind`
).join('\n')}

Please provide a helpful, conversational response that:
1. Directly answers the user's question
2. Provides relevant weather insights
3. Includes practical recommendations if applicable
4. Uses friendly, conversational tone
5. Keeps the response concise but informative (max 150 words)

Focus on what the user is specifically asking about and provide actionable insights.`;
  }

  /**
   * Get response from OpenAI
   */
  async getAIResponse(prompt) {
    try {
      const completion = await openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful weather assistant that provides clear, practical advice based on weather data. Be conversational and helpful.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 300,
        temperature: 0.7
      });

      return completion.choices[0].message.content.trim();
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error('Unable to generate AI response');
    }
  }

  /**
   * Get AI-powered weather summary
   */
  async getWeatherSummary(location, units = 'metric') {
    try {
      const weatherData = await weatherService.getWeatherByCoordinates(location.lat, location.lng, units);
      const forecastData = await weatherService.getForecastByCoordinates(location.lat, location.lng, units);
      
      const weatherContext = this.prepareWeatherContext(weatherData, forecastData, units);
      
      const prompt = `Create a brief, engaging weather summary for ${location.name || 'this location'}:

Current: ${weatherContext.current.temperature}, ${weatherContext.current.description}
Forecast: ${weatherContext.forecast.slice(0, 3).map(f => `${f.temperature}, ${f.description}`).join(' | ')}

Make it conversational and highlight any notable weather patterns or recommendations. Keep it under 100 words.`;

      const summary = await this.getAIResponse(prompt);
      
      return {
        success: true,
        summary: summary,
        weatherData: weatherData
      };
    } catch (error) {
      console.error('Weather Summary Error:', error);
      return {
        success: false,
        error: 'Unable to generate weather summary'
      };
    }
  }
}

module.exports = new AIService();
