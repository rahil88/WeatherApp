# Weather App Frontend

A modern React application for weather tracking and location management, built with Vite, Tailwind CSS, and shadcn/ui components.

## Features

- **User Authentication**: Register, login, and logout functionality
- **Weather Search**: Search for weather by location name
- **Current Location**: Get weather for your current GPS location
- **5-Day Forecast**: View detailed weather forecasts
- **Favorites Management**: Save and manage favorite locations
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Beautiful interface built with Tailwind CSS and shadcn/ui

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Re-usable component library
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Hook Form** - Form handling and validation
- **Zod** - Schema validation
- **Lucide React** - Icon library

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running on `http://localhost:3000`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
src/
├── components/
│   ├── ui/           # shadcn/ui components
│   ├── WeatherCard.jsx
│   └── LocationSearch.jsx
├── contexts/
│   └── AuthContext.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   └── Register.jsx
├── services/
│   └── api.js
├── lib/
│   └── utils.js
├── App.jsx
└── main.jsx
```

## API Integration

The frontend communicates with the backend API through the following endpoints:

- **Authentication**: `/api/v1/users/register`, `/api/v1/users/login`
- **Weather**: `/api/v1/weather/current/:location`, `/api/v1/weather/forecast/:location`
- **Location**: `/api/v1/location/search/:query`
- **Favorites**: `/api/v1/users/favorites`

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
