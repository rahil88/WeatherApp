# AI Weather Assistant Features

This document describes the AI-powered features added to the Weather App using OpenAI's GPT-3.5-turbo model.

## Features

### 1. Natural Language Weather Queries
Users can ask questions about weather in natural language and receive AI-powered responses.

**Endpoint:** `POST /api/v1/ai/weather-query`

**Example Queries:**
- "What's the weather like for a picnic today?"
- "Should I bring an umbrella?"
- "Is it good weather for running?"
- "What activities would be good today?"
- "Will it rain tomorrow?"
- "Is it safe to drive today?"

### 2. AI Weather Summary
Get AI-generated weather summaries for any location.

**Endpoint:** `GET /api/v1/ai/weather-summary`

### 3. Activity Suggestions
Get AI-powered activity recommendations based on current weather conditions.

**Endpoint:** `GET /api/v1/ai/activity-suggestions`

## API Endpoints

### POST /api/v1/ai/weather-query
Process natural language weather queries.

**Request Body:**
```json
{
  "query": "What's the weather like for a picnic today?",
  "location": {
    "lat": 40.7128,
    "lng": -74.0060,
    "name": "New York"
  },
  "units": "metric"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "query": "What's the weather like for a picnic today?",
    "response": "Based on the current weather conditions...",
    "weatherData": { /* current weather data */ },
    "timestamp": "2024-01-01T12:00:00.000Z"
  }
}
```

### GET /api/v1/ai/weather-summary
Get AI-generated weather summary.

**Query Parameters:**
- `lat` (required): Latitude
- `lng` (required): Longitude
- `units` (optional): "metric" or "imperial"

### GET /api/v1/ai/activity-suggestions
Get activity recommendations based on weather.

**Query Parameters:**
- `lat` (required): Latitude
- `lng` (required): Longitude
- `units` (optional): "metric" or "imperial"

## Rate Limiting

- Weather Queries: 10 requests per 15 minutes
- Weather Summary: 20 requests per 15 minutes
- Activity Suggestions: 15 requests per 15 minutes

## Authentication

All AI endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Environment Variables

Add your OpenAI API key to your `.env` file:

```
OPENAI_API_KEY=your-openai-api-key-here
```

## Frontend Integration

The AI features are integrated into the frontend with a new "AI Assistant" tab in the Dashboard. Users can:

1. Ask natural language questions about weather
2. Get instant AI-powered responses
3. View example queries for inspiration
4. See the weather data used for AI analysis

## Error Handling

The AI service includes comprehensive error handling:

- Invalid API keys
- Network timeouts
- Rate limiting
- Invalid location data
- OpenAI API errors

## Testing

Run the AI service tests:

```bash
npm test -- tests/services/aiService.test.js
```

## Security Considerations

1. **API Key Protection**: OpenAI API key is stored in environment variables
2. **Rate Limiting**: Prevents abuse and controls costs
3. **Input Validation**: All user inputs are validated
4. **Authentication**: All endpoints require user authentication
5. **Error Sanitization**: Error messages don't expose sensitive information

## Cost Management

- Uses GPT-3.5-turbo for cost efficiency
- Implements rate limiting to control API usage
- Caches weather data to reduce redundant API calls
- Monitors token usage for cost tracking

## Future Enhancements

Potential improvements for the AI features:

1. **Conversation History**: Remember previous queries for context
2. **Personalization**: Learn user preferences over time
3. **Voice Integration**: Add speech-to-text capabilities
4. **Multi-language Support**: Support for multiple languages
5. **Advanced Analytics**: Track popular queries and improve responses
