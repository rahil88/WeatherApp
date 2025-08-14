# Weather App Backend

A comprehensive weather application backend with real-time weather data, AI-powered features, and data export capabilities.

## Features

### Core Weather Features
- **Current Weather**: Get real-time weather data for any location
- **5-Day Forecast**: Detailed weather forecasts
- **Hourly Forecast**: Hour-by-hour weather predictions
- **Weather Alerts**: Severe weather notifications
- **Weather History**: Historical weather data
- **Location Search**: Search by city, coordinates, or landmarks
- **Current Location**: GPS-based weather data

### AI-Powered Features
- **Natural Language Queries**: Ask weather questions in plain English
- **AI Weather Summaries**: AI-generated weather insights
- **Activity Suggestions**: Weather-based activity recommendations

### Data Export (NEW!)
- **Multiple Formats**: Export data in JSON, XML, CSV, PDF, and Markdown
- **Filtered Exports**: Export weather data with location, date range, and type filters
- **Current Weather Export**: Export current weather for specific locations
- **Favorites Export**: Export user's favorite locations
- **Automatic Cleanup**: Temporary files are automatically cleaned up

### User Management
- **User Registration & Authentication**: JWT-based authentication
- **User Profiles**: Manage user preferences and settings
- **Favorite Locations**: Save and manage favorite weather locations
- **Role-based Access**: User roles and permissions

## API Endpoints

### Weather Endpoints
- `GET /api/v1/weather/current/:location` - Get current weather
- `GET /api/v1/weather/forecast/:location` - Get 5-day forecast
- `GET /api/v1/weather/current-location` - Get weather for current location
- `GET /api/v1/weather/hourly/:location` - Get hourly forecast
- `GET /api/v1/weather/alerts/:location` - Get weather alerts
- `GET /api/v1/weather/history/:location` - Get weather history

### Location Endpoints
- `GET /api/v1/location/search/:query` - Search for locations
- `GET /api/v1/location/coordinates/:lat/:lon` - Get location by coordinates
- `GET /api/v1/location/weather/:lat/:lon` - Get weather by coordinates

### User Endpoints
- `POST /api/v1/users/register` - Register new user
- `POST /api/v1/users/login` - User login
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update user profile
- `GET /api/v1/users/favorites` - Get user favorites
- `POST /api/v1/users/favorites` - Add favorite location
- `DELETE /api/v1/users/favorites/:location` - Remove favorite location

### AI Endpoints
- `POST /api/v1/ai/weather-query` - Process natural language weather queries
- `GET /api/v1/ai/weather-summary` - Get AI weather summary
- `GET /api/v1/ai/activity-suggestions` - Get activity suggestions

### Export Endpoints (NEW!)
- `POST /api/v1/export/weather` - Export filtered weather data
- `GET /api/v1/export/weather/:location` - Export current weather for location
- `GET /api/v1/export/favorites` - Export user's favorite locations
- `GET /api/v1/export/formats` - Get available export formats

## Data Export Features

### Supported Formats
1. **JSON** - JavaScript Object Notation
2. **XML** - Extensible Markup Language
3. **CSV** - Comma-Separated Values
4. **PDF** - Portable Document Format
5. **Markdown** - Markdown text format

### Export Types
1. **Filtered Weather Data** - Export weather data with filters (location, date range, type)
2. **Current Weather** - Export current weather for a specific location
3. **Favorite Locations** - Export user's saved favorite locations

### Export Examples

#### Export Filtered Weather Data
```bash
POST /api/v1/export/weather
{
  "format": "csv",
  "location": "New York",
  "type": "current",
  "dateRange": {
    "startDate": "2024-01-01",
    "endDate": "2024-01-31"
  }
}
```

#### Export Current Weather
```bash
GET /api/v1/export/weather/New%20York?format=pdf
```

#### Export Favorites
```bash
GET /api/v1/export/favorites?format=json
```

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with your configuration:
   ```env
   PORT=3000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   WEATHER_API_KEY=your_weather_api_key
   OPENAI_API_KEY=your_openai_api_key
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

## Dependencies

### Core Dependencies
- **Express.js** - Web framework
- **MongoDB/Mongoose** - Database
- **JWT** - Authentication
- **Axios** - HTTP client
- **OpenAI** - AI features

### Export Dependencies (NEW!)
- **Puppeteer** - PDF generation
- **xml2js** - XML processing
- **csv-writer** - CSV generation
- **markdown-it** - Markdown processing

## Security Features

- JWT-based authentication
- Rate limiting
- Input validation
- Error handling
- File cleanup for exports
- Secure file downloads

## Error Handling

The API includes comprehensive error handling:
- Validation errors
- Authentication errors
- Database errors
- External API errors
- Export processing errors

## Rate Limiting

- General API: 100 requests per 15 minutes
- Weather API: 50 requests per 15 minutes
- AI API: 10 requests per 15 minutes
- Export API: 20 requests per 15 minutes

## Testing

Run tests:
```bash
npm test
```

## License

MIT License
