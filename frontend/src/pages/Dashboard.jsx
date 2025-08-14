import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { weatherAPI, favoritesAPI } from '../services/api'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { LoadingSpinner } from '../components/ui/loading-spinner'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../components/ui/tooltip'
import WeatherCard from '../components/WeatherCard'
import EnhancedWeatherCard from '../components/EnhancedWeatherCard'
import HourlyForecast from '../components/HourlyForecast'
import WeatherAlerts from '../components/WeatherAlerts'
import WeatherHistory from '../components/WeatherHistory'
import AIWeatherQuery from '../components/AIWeatherQuery'
import DataExport from '../components/DataExport'

import LocationSearch from '../components/LocationSearch'
import { LogOut, Heart, MapPin, RefreshCw, Trash2, Star, Check, Thermometer, Droplets, Wind, Eye, Settings, Info } from 'lucide-react'
import { ThemeToggle } from '../components/ui/theme-toggle'

const PM_ACCELERATOR_DESCRIPTION = {
  title: "Product Manager Accelerator",
  description: "The Product Manager Accelerator Program is designed to support PM professionals through every stage of their careers. From students looking for entry-level jobs to Directors looking to take on a leadership role, our program has helped over hundreds of students fulfill their career aspirations.",
  community: "Our Product Manager Accelerator community are ambitious and committed. Through our program they have learnt, honed and developed new PM and leadership skills, giving them a strong foundation for their future endeavors.",
  services: [
    {
      name: "PMA Pro",
      description: "End-to-end product manager job hunting program that helps you master FAANG-level Product Management skills, conduct unlimited mock interviews, and gain job referrals through our largest alumni network. 25% of our offers came from tier 1 companies and get paid as high as $800K/year."
    },
    {
      name: "AI PM Bootcamp",
      description: "Gain hands-on AI Product Management skills by building a real-life AI product with a team of AI Engineers, data scientists, and designers. We will also help you launch your product with real user engagement using our 100,000+ PM community and social media channels."
    },
    {
      name: "PMA Power Skills",
      description: "Designed for existing product managers to sharpen their product management skills, leadership skills, and executive presentation skills"
    },
    {
      name: "PMA Leader",
      description: "We help you accelerate your product management career, get promoted to Director and product executive levels, and win in the board room."
    },
    {
      name: "1:1 Resume Review",
      description: "We help you rewrite your killer product manager resume to stand out from the crowd, with an interview guarantee. Get started by using our FREE killer PM resume template used by over 14,000 product managers."
    }
  ],
  links: {
    website: "https://www.pmaccelerator.io/",
    resume: "https://www.drnancyli.com/pmresume",
    youtube: "https://www.youtube.com/c/drnancyli",
    instagram: "@drnancyli",
    linkedin: "https://www.linkedin.com/company/product-manager-accelerator/"
  },
  contact: {
    phone: "+19548891063",
    location: "Boston, MA",
    founded: "2020",
    size: "2-10 employees",
    members: "139 associated members"
  }
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [currentWeather, setCurrentWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [hourlyForecast, setHourlyForecast] = useState(null)
  const [weatherAlerts, setWeatherAlerts] = useState(null)
  const [weatherHistory, setWeatherHistory] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [favoritesWeather, setFavoritesWeather] = useState({})
  const [loading, setLoading] = useState(false)
  const [favoritesLoading, setFavoritesLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [addingToFavorites, setAddingToFavorites] = useState(false)
  const [justAddedToFavorites, setJustAddedToFavorites] = useState(null)
  const [useEnhancedCard, setUseEnhancedCard] = useState(true)
  const [activeTab, setActiveTab] = useState('current') // current, hourly, alerts, history, ai, export
  const [showInfoModal, setShowInfoModal] = useState(false)
  
  useEffect(() => {
    loadFavorites()
    getCurrentLocationWeather()
  }, [])

  // Reset the "just added" state after animation
  useEffect(() => {
    if (justAddedToFavorites) {
      const timer = setTimeout(() => {
        setJustAddedToFavorites(null)
      }, 2000) // Reset after 2 seconds
      return () => clearTimeout(timer)
    }
  }, [justAddedToFavorites])

  const loadFavorites = async () => {
    try {
      const response = await favoritesAPI.getFavorites()
      const finalFavoritesData = response.data.data?.favorites || response.data.favorites || []
      setFavorites([...finalFavoritesData])
      
      // Load weather for all favorites
      if (finalFavoritesData.length > 0) {
        loadFavoritesWeather(finalFavoritesData)
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
    }
  }

  const loadFavoritesWeather = async (favoritesList) => {
    setFavoritesLoading(true)
    const weatherData = {}
    
    try {
      const weatherPromises = favoritesList.map(async (favorite) => {
        try {
          const response = await weatherAPI.getCurrentWeather(favorite.location)
          return { location: favorite.location, data: response.data.data }
        } catch (error) {
          console.error(`Error loading weather for ${favorite.location}:`, error)
          return { location: favorite.location, data: null }
        }
      })
      
      const results = await Promise.all(weatherPromises)
      results.forEach(result => {
        if (result.data) {
          weatherData[result.location] = result.data
        }
      })
      
      setFavoritesWeather(weatherData)
    } catch (error) {
      console.error('Error loading favorites weather:', error)
    } finally {
      setFavoritesLoading(false)
    }
  }

  const getCurrentLocationWeather = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          await fetchWeatherByCoordinates(latitude, longitude)
        },
        (error) => {
          console.error('Error getting location:', error)
          setError('Unable to get your current location')
        }
      )
    } else {
      setError('Geolocation is not supported by this browser')
    }
  }

  const fetchWeatherByCoordinates = async (lat, lon) => {
    setLoading(true)
    setError(null)
    
    // Ensure coordinates are valid numbers and format them properly
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    
    // Validate coordinates before making API calls
    if (isNaN(latNum) || isNaN(lonNum) || latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
      setError('Invalid coordinates received from GPS');
      setLoading(false);
      return;
    }
    
    // Format coordinates to reasonable precision (6 decimal places)
    const formattedLat = latNum.toFixed(6);
    const formattedLon = lonNum.toFixed(6);
    
    try {
      const [currentResponse, forecastResponse, hourlyResponse, alertsResponse, historyResponse] = await Promise.all([
        weatherAPI.getCurrentLocationWeather(formattedLat, formattedLon),
        weatherAPI.getForecast(`${formattedLat},${formattedLon}`),
        weatherAPI.getHourlyForecast(`${formattedLat},${formattedLon}`),
        weatherAPI.getWeatherAlerts(`${formattedLat},${formattedLon}`),
        weatherAPI.getWeatherHistory(`${formattedLat},${formattedLon}`)
      ])
      
      setCurrentWeather(currentResponse.data.data)
      setForecast(forecastResponse.data.data)
      setHourlyForecast(hourlyResponse.data.data)
      setWeatherAlerts(alertsResponse.data.data)
      setWeatherHistory(historyResponse.data.data)
      setSelectedLocation(currentResponse.data.data.location)
    } catch (error) {
      console.error('Error fetching weather:', error)
      setError('Failed to fetch weather data')
    } finally {
      setLoading(false)
    }
  }

  const handleLocationSelect = async (location) => {
    setLoading(true)
    setError(null)
    setSelectedLocation(location)
    
    try {
      const [currentResponse, forecastResponse, hourlyResponse, alertsResponse, historyResponse] = await Promise.all([
        weatherAPI.getCurrentWeather(location.name),
        weatherAPI.getForecast(location.name),
        weatherAPI.getHourlyForecast(location.name),
        weatherAPI.getWeatherAlerts(location.name),
        weatherAPI.getWeatherHistory(location.name)
      ])
      
      setCurrentWeather(currentResponse.data.data)
      setForecast(forecastResponse.data.data)
      setHourlyForecast(hourlyResponse.data.data)
      setWeatherAlerts(alertsResponse.data.data)
      setWeatherHistory(historyResponse.data.data)
    } catch (error) {
      console.error('Error fetching weather:', error)
      setError('Failed to fetch weather data for this location')
    } finally {
      setLoading(false)
    }
  }

  const addToFavorites = async (location) => {
    if (addingToFavorites) return // Prevent multiple clicks
    
    setAddingToFavorites(true)
    setError(null)
    
    try {
      const locationName = selectedLocation?.name || currentWeather.location?.name || location
      const coordinates = currentWeather?.location?.coordinates || null
      
      const response = await favoritesAPI.addFavorite(locationName, locationName, coordinates)
      
      // Set the just added state for animation
      setJustAddedToFavorites(locationName)
      
      // Update favorites state immediately from the response
      if (response.data && response.data.favorites) {
        setFavorites(response.data.favorites)
        
        // Load weather for the new favorites
        if (response.data.favorites.length > 0) {
          loadFavoritesWeather(response.data.favorites)
        }
      } else {
        // Fallback: reload favorites
        await loadFavorites()
      }
      
      // Add the current weather to favorites weather state immediately
      if (currentWeather) {
        setFavoritesWeather(prev => ({
          ...prev,
          [locationName]: currentWeather
        }))
      }
      
    } catch (error) {
      console.error('Error adding to favorites:', error)
      setError('Failed to add location to favorites')
    } finally {
      setAddingToFavorites(false)
    }
  }

  const removeFromFavorites = async (location) => {
    try {
      await favoritesAPI.removeFavorite(location)
      await loadFavorites()
      
      // Remove from favorites weather state
      setFavoritesWeather(prev => {
        const newState = { ...prev }
        delete newState[location]
        return newState
      })
    } catch (error) {
      console.error('Error removing from favorites:', error)
      setError('Failed to remove location from favorites')
    }
  }

  const refreshFavoritesWeather = async () => {
    if (favorites.length > 0) {
      await loadFavoritesWeather(favorites)
    }
  }

  const handleLogout = () => {
    logout()
  }

  const isLocationInFavorites = (locationName) => {
    return favorites.some(fav => fav.location === locationName)
  }

  const getCurrentLocationName = () => {
    return selectedLocation?.name || currentWeather?.location?.name
  }

  const isJustAdded = (locationName) => {
    return justAddedToFavorites === locationName
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Weather App</h1>
              <span className="text-sm text-gray-500 dark:text-gray-400">by Rahil Shah</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowInfoModal(true)}
                      className="h-8 w-8 p-0"
                    >
                      <Info className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>About PM Accelerator</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 dark:text-gray-300">Welcome, {user?.name || user?.email}</span>
              <ThemeToggle />
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <TooltipProvider>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Search Location</CardTitle>
              <CardDescription>
                Enter a city name or use your current location
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <LocationSearch onLocationSelect={handleLocationSelect} />
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={getCurrentLocationWeather}
                  disabled={loading}
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  Use Current Location
                </Button>
                {currentWeather && (
                  <Button 
                    variant={isLocationInFavorites(getCurrentLocationName()) ? "default" : "outline"}
                    onClick={() => addToFavorites(getCurrentLocationName())}
                    disabled={isLocationInFavorites(getCurrentLocationName()) || addingToFavorites}
                    className={`transition-all duration-300 ease-in-out ${
                      isJustAdded(getCurrentLocationName()) 
                        ? 'bg-green-500 hover:bg-green-600 text-white' 
                        : ''
                    }`}
                  >
                    {addingToFavorites && isLocationInFavorites(getCurrentLocationName()) ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Adding...
                      </>
                    ) : isJustAdded(getCurrentLocationName()) ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Added!
                      </>
                    ) : isLocationInFavorites(getCurrentLocationName()) ? (
                      <>
                        <Star className="h-4 w-4 mr-2" />
                        Favorited
                      </>
                    ) : (
                      <>
                        <Heart className="h-4 w-4 mr-2" />
                        Add to Favorites
                      </>
                    )}
                  </Button>
                )}
                <Button 
                  variant="outline"
                  onClick={() => setUseEnhancedCard(!useEnhancedCard)}
                  title="Toggle enhanced weather card"
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>



        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="flex items-center gap-2">
              <LoadingSpinner size="lg" />
              <span className="text-gray-600 dark:text-gray-300">Loading weather data...</span>
            </div>
          </div>
        )}

        {/* Weather Display */}
        {currentWeather && !loading && (
          <div className="space-y-6">
            {/* Weather Tabs */}
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
              {[
                { id: 'current', label: 'Current Weather' },
                { id: 'hourly', label: 'Hourly Forecast' },
                { id: 'alerts', label: 'Weather Alerts' },
                { id: 'history', label: 'Weather History' },
                { id: 'ai', label: 'AI Assistant' },
                { id: 'export', label: 'Data Export' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Current Weather Tab */}
            {activeTab === 'current' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Current Weather Card */}
                <div className="lg:col-span-1">
                  {useEnhancedCard ? (
                    <EnhancedWeatherCard 
                      weather={currentWeather.current}
                      location={selectedLocation?.name || currentWeather.location?.name || 'Unknown Location'}
                    />
                  ) : (
                    <WeatherCard 
                      weather={{
                        temperature: currentWeather.current?.temperature?.celsius || 0,
                        humidity: currentWeather.current?.humidity || 0,
                        windSpeed: currentWeather.current?.wind?.speed || 0,
                        visibility: currentWeather.current?.visibility || 0,
                        description: currentWeather.current?.weather?.description || 'Unknown'
                      }}
                      location={selectedLocation?.name || currentWeather.location?.name || 'Unknown Location'}
                    />
                  )}
                </div>

                {/* Forecast */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>5-Day Forecast</CardTitle>
                      <CardDescription>
                        Weather forecast for the next 5 days
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {forecast && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                          {forecast.forecast?.slice(0, 5).map((day, index) => (
                            <Tooltip key={index}>
                              <TooltipTrigger asChild>
                                <div className="text-center p-4 border dark:border-gray-600 rounded-lg cursor-help hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                  <div className="font-medium text-sm dark:text-white">
                                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                                  </div>
                                  <div className="text-2xl font-bold mt-2 dark:text-white">
                                    {Math.round(day.temperature.max.celsius)}°C
                                  </div>
                                  <div className="text-sm text-gray-600 dark:text-gray-300 mt-1 capitalize">
                                    {day.weather.description}
                                  </div>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                <div className="space-y-2">
                                  <div className="font-semibold">
                                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                                  </div>
                                  <div className="space-y-1 text-sm">
                                    <div className="flex items-center gap-2">
                                      <Thermometer className="h-4 w-4 text-red-500" />
                                      <span>High: {Math.round(day.temperature.max.celsius)}°C / Low: {Math.round(day.temperature.min.celsius)}°C</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Droplets className="h-4 w-4 text-blue-500" />
                                      <span>Humidity: {day.humidity}%</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Wind className="h-4 w-4 text-gray-500" />
                                      <span>Wind: {day.wind.speed} km/h</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Eye className="h-4 w-4 text-purple-500" />
                                      <span>Clouds: {day.clouds}%</span>
                                    </div>
                                    {day.pop > 0 && (
                                      <div className="text-blue-600 font-medium">
                                        Rain chance: {Math.round(day.pop * 100)}%
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* Hourly Forecast Tab */}
            {activeTab === 'hourly' && (
              <HourlyForecast 
                hourlyData={hourlyForecast}
                location={selectedLocation?.name || currentWeather.location?.name || 'Unknown Location'}
              />
            )}

            {/* Weather Alerts Tab */}
            {activeTab === 'alerts' && (
              <WeatherAlerts 
                alertsData={weatherAlerts}
                location={selectedLocation?.name || currentWeather.location?.name || 'Unknown Location'}
              />
            )}

            {/* Weather History Tab */}
            {activeTab === 'history' && (
              <WeatherHistory 
                historyData={weatherHistory}
                location={selectedLocation?.name || currentWeather.location?.name || 'Unknown Location'}
              />
            )}

            {/* AI Assistant Tab */}
            {activeTab === 'ai' && (
              <AIWeatherQuery 
                location={{
                  lat: selectedLocation?.lat || currentWeather.location?.lat,
                  lng: selectedLocation?.lng || currentWeather.location?.lng,
                  name: selectedLocation?.name || currentWeather.location?.name
                }}
                units="metric"
                onLocationSelect={handleLocationSelect}
              />
            )}

            {/* Data Export Tab */}
            {activeTab === 'export' && (
              <DataExport />
            )}
          </div>
        )}

        {/* Favorites Section */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    Favorite Locations ({favorites.length})
                  </CardTitle>
                  <CardDescription>
                    Your saved locations for quick access
                  </CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={refreshFavoritesWeather}
                  disabled={favoritesLoading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${favoritesLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {favoritesLoading && (
                <div className="flex justify-center items-center py-8">
                  <div className="flex items-center gap-2">
                    <LoadingSpinner size="md" />
                    <span className="text-gray-600 dark:text-gray-300">Loading favorites weather...</span>
                  </div>
                </div>
              )}
              
              {!favoritesLoading && favorites.length === 0 && (
                <div className="text-center py-8">
                  <Star className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Favorite Locations</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    Add locations to your favorites to see their weather at a glance
                  </p>
                  <Button 
                    variant="outline"
                    onClick={() => addToFavorites(getCurrentLocationName())}
                    disabled={addingToFavorites}
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Add Current Location to Favorites
                  </Button>
                </div>
              )}
              
              {!favoritesLoading && favorites.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favorites.map((favorite, index) => {
                    const weatherData = favoritesWeather[favorite.location]
                    const isNewlyAdded = isJustAdded(favorite.location)
                    
                    return (
                      <div 
                        key={index} 
                        className={`relative transition-all duration-500 ease-in-out ${
                          isNewlyAdded ? 'animate-pulse scale-105' : ''
                        }`}
                      >
                        {weatherData ? (
                          <div className="relative">
                            {useEnhancedCard ? (
                              <EnhancedWeatherCard 
                                weather={weatherData.current}
                                location={favorite.name || favorite.location}
                                compact={true}
                              />
                            ) : (
                              <WeatherCard 
                                weather={{
                                  temperature: weatherData.current?.temperature?.celsius || 0,
                                  humidity: weatherData.current?.humidity || 0,
                                  windSpeed: weatherData.current?.wind?.speed || 0,
                                  visibility: weatherData.current?.visibility || 0,
                                  description: weatherData.current?.weather?.description || 'Unknown'
                                }}
                                location={favorite.name || favorite.location}
                                compact={true}
                              />
                            )}
                            <div className="absolute top-2 right-2 flex gap-1">
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="h-8 w-8 p-0 bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-800 border-gray-200 dark:border-gray-600"
                                onClick={() => handleLocationSelect({ name: favorite.location })}
                                title="View Details"
                              >
                                <MapPin className="h-3 w-3 text-gray-600 dark:text-gray-300" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="h-8 w-8 p-0 bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-800 text-red-500 hover:text-red-600 border-gray-200 dark:border-gray-600"
                                onClick={() => removeFromFavorites(favorite.location)}
                                title="Remove from Favorites"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                            {isNewlyAdded && (
                              <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full animate-bounce">
                                New!
                              </div>
                            )}
                          </div>
                        ) : (
                          <Card className="h-full">
                            <CardContent className="p-6">
                              <div className="text-center">
                                <div className="text-lg font-semibold mb-2 dark:text-white">{favorite.name || favorite.location}</div>
                                <div className="text-sm text-gray-600 dark:text-gray-300 mb-4">Weather data unavailable</div>
                                <div className="flex gap-2 justify-center">
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => handleLocationSelect({ name: favorite.location })}
                                  >
                                    View
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => removeFromFavorites(favorite.location)}
                                    className="text-red-500 hover:text-red-600"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        </div>
      </TooltipProvider>

      {/* PM Accelerator Info Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{PM_ACCELERATOR_DESCRIPTION.title}</h2>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowInfoModal(false)}
                  className="h-8 w-8 p-0"
                >
                  <span className="text-2xl">&times;</span>
                </Button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">{PM_ACCELERATOR_DESCRIPTION.description}</p>
                  <p className="text-gray-700 dark:text-gray-300">{PM_ACCELERATOR_DESCRIPTION.community}</p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Our Services</h3>
                  <div className="space-y-4">
                    {PM_ACCELERATOR_DESCRIPTION.services.map((service, index) => (
                      <div key={index} className="border-l-4 border-blue-500 pl-4">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">🚀 {service.name}</h4>
                        <p className="text-gray-700 dark:text-gray-300 text-sm">{service.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Free Resources</h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">
                    We also published over 500+ free training and courses. Please go to our YouTube channel and Instagram to start learning for free today.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Contact Information</h4>
                    <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <p><strong>Website:</strong> <a href={PM_ACCELERATOR_DESCRIPTION.links.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">pmaccelerator.io</a></p>
                      <p><strong>Phone:</strong> {PM_ACCELERATOR_DESCRIPTION.contact.phone}</p>
                      <p><strong>Location:</strong> {PM_ACCELERATOR_DESCRIPTION.contact.location}</p>
                      <p><strong>Founded:</strong> {PM_ACCELERATOR_DESCRIPTION.contact.founded}</p>
                      <p><strong>Company Size:</strong> {PM_ACCELERATOR_DESCRIPTION.contact.size}</p>
                      <p><strong>LinkedIn Members:</strong> {PM_ACCELERATOR_DESCRIPTION.contact.members}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Links</h4>
                    <div className="space-y-2 text-sm">
                      <p><a href={PM_ACCELERATOR_DESCRIPTION.links.resume} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Free PM Resume Template</a></p>
                      <p><a href={PM_ACCELERATOR_DESCRIPTION.links.youtube} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">YouTube Channel</a></p>
                      <p><a href={PM_ACCELERATOR_DESCRIPTION.links.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">LinkedIn Page</a></p>
                      <p><span className="text-gray-700 dark:text-gray-300">Instagram: {PM_ACCELERATOR_DESCRIPTION.links.instagram}</span></p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
