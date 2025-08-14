# WeatherApp

A full-stack weather application built with React (frontend) and Node.js/Express (backend) that provides real-time weather data, AI-powered weather insights, and data export capabilities.

## Features

- 🌤️ **Real-time Weather Data**: Get current weather conditions and forecasts
- 📍 **Location Search**: Search for weather by city name or coordinates
- 🤖 **AI Weather Insights**: AI-powered weather analysis and recommendations
- 📊 **Weather History**: View historical weather data
- ⚠️ **Weather Alerts**: Receive weather warnings and alerts
- 📈 **Data Export**: Export weather data in various formats
- 🌙 **Dark/Light Theme**: Toggle between themes
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Jest** - Testing framework

### APIs & Services
- **OpenWeatherMap API** - Weather data
- **Geocoding API** - Location services
- **AI Services** - Weather insights

## Project Structure

```
WeatherApp/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── contexts/      # React contexts
│   │   └── lib/           # Utility functions
│   └── public/            # Static assets
└── backend/           # Node.js backend application
    ├── src/
    │   ├── controllers/   # Route controllers
    │   ├── models/        # Database models
    │   ├── routes/        # API routes
    │   ├── services/      # Business logic
    │   ├── middleware/    # Express middleware
    │   └── utils/         # Utility functions
    └── tests/             # Test files
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MongoDB (local or cloud)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/WeatherApp.git
   cd WeatherApp
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**

   Create `.env` files in both `backend/` and `frontend/` directories:

   **Backend (.env)**
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   WEATHER_API_KEY=your_openweathermap_api_key
   NODE_ENV=development
   ```

   **Frontend (.env)**
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

5. **Start the development servers**

   **Backend:**
   ```bash
   cd backend
   npm run dev
   ```

   **Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

6. **Open your browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## API Endpoints

### Weather
- `GET /api/weather/current/:location` - Get current weather
- `GET /api/weather/forecast/:location` - Get weather forecast
- `GET /api/weather/history/:location` - Get weather history

### Locations
- `GET /api/locations/search` - Search locations
- `POST /api/locations/favorite` - Add favorite location
- `GET /api/locations/favorites` - Get favorite locations

### AI Features
- `POST /api/ai/weather-query` - Get AI weather insights
- `GET /api/ai/weather-analysis/:location` - Get weather analysis

### Export
- `GET /api/export/weather/:location` - Export weather data

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Deployment

### Backend Deployment
1. Set up environment variables for production
2. Build the application: `npm run build`
3. Deploy to your preferred hosting service (Heroku, Vercel, etc.)

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `dist/` folder to your hosting service

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [OpenWeatherMap](https://openweathermap.org/) for weather data
- [React](https://reactjs.org/) for the frontend framework
- [Express.js](https://expressjs.com/) for the backend framework
- [Tailwind CSS](https://tailwindcss.com/) for styling
