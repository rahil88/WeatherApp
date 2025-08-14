import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip'
import { 
  MapPin, 
  Thermometer, 
  Droplets, 
  Wind, 
  Eye, 
  Gauge, 
  Sunrise, 
  Sunset,
  Cloud,
  Sun,
  CloudRain,
  CloudLightning,
  Snowflake
} from 'lucide-react'

const EnhancedWeatherCard = ({ weather, location, compact = false }) => {
  const formatTemperature = (temp) => `${Math.round(temp)}°C`
  const formatHumidity = (humidity) => `${humidity}%`
  const formatWindSpeed = (speed) => `${speed} km/h`
  const formatVisibility = (visibility) => `${(visibility / 1000).toFixed(1)} km`
  const formatPressure = (pressure) => `${pressure} hPa`
  const formatTime = (timeString) => {
    return new Date(timeString).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
  }

  const getWindDirection = (degrees) => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
    const index = Math.round(degrees / 22.5) % 16
    return directions[index]
  }

  const getWeatherIcon = (description) => {
    const desc = description?.toLowerCase() || ''
    
    if (desc.includes('clear') || desc.includes('sun')) {
      return <Sun className="w-16 h-16 text-yellow-500" />
    } else if (desc.includes('cloud') && desc.includes('rain')) {
      return <CloudRain className="w-16 h-16 text-blue-500" />
    } else if (desc.includes('thunder') || desc.includes('lightning')) {
      return <CloudLightning className="w-16 h-16 text-yellow-600" />
    } else if (desc.includes('snow')) {
      return <Snowflake className="w-16 h-16 text-blue-300" />
    } else if (desc.includes('cloud')) {
      return <Cloud className="w-16 h-16 text-gray-500" />
    } else {
      return <Sun className="w-16 h-16 text-yellow-500" />
    }
  }

  return (
    <TooltipProvider>
      <Card className="w-full">
        <CardHeader className={compact ? "pb-2" : ""}>
          <CardTitle className={`flex items-center gap-2 ${compact ? "text-base" : ""}`}>
            <MapPin className="h-5 w-5 text-blue-500" />
            {location}
          </CardTitle>
        </CardHeader>
        <CardContent className={compact ? "space-y-2" : "space-y-4"}>
          {/* Weather Icon and Description */}
          {weather.weather && (
            <div className="flex items-center justify-center mb-4">
              <div className="text-center">
                {weather.weather.icon_url ? (
                  <img 
                    src={weather.weather.icon_url} 
                    alt={weather.weather.description}
                    className="w-16 h-16 mx-auto"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'block'
                    }}
                  />
                ) : null}
                <div className={`w-16 h-16 mx-auto ${weather.weather.icon_url ? 'hidden' : 'block'}`}>
                  {getWeatherIcon(weather.weather.description)}
                </div>
                <p className={`text-muted-foreground capitalize mt-2 ${compact ? "text-xs" : "text-sm"}`}>
                  {weather.weather.description}
                </p>
              </div>
            </div>
          )}

          {/* Temperature Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Thermometer className="h-5 w-5 text-red-500 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Current temperature</p>
                  </TooltipContent>
                </Tooltip>
                <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Temperature</span>
              </div>
              <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
                {formatTemperature(weather.temperature?.celsius || weather.temperature || 0)}
              </span>
            </div>

            {/* Feels Like Temperature */}
            {weather.feels_like && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Thermometer className="h-4 w-4 text-orange-500 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Feels like temperature</p>
                    </TooltipContent>
                  </Tooltip>
                  <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Feels like</span>
                </div>
                <span className={`font-medium ${compact ? "text-sm" : "text-base"}`}>
                  {formatTemperature(weather.feels_like.celsius || weather.feels_like || 0)}
                </span>
              </div>
            )}
          </div>

          {/* Humidity */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-blue-500" />
              <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Humidity</span>
            </div>
            <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
              {formatHumidity(weather.humidity || 0)}
            </span>
          </div>

          {/* Wind Information */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wind className="h-5 w-5 text-gray-500" />
                <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Wind Speed</span>
              </div>
              <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
                {formatWindSpeed(weather.wind?.speed || weather.windSpeed || 0)}
              </span>
            </div>

            {/* Wind Direction */}
            {weather.wind?.direction && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Wind Direction</span>
                </div>
                <span className={`font-medium ${compact ? "text-sm" : "text-base"}`}>
                  {getWindDirection(weather.wind.direction)} ({weather.wind.direction}°)
                </span>
              </div>
            )}
          </div>

          {/* Visibility */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-purple-500" />
              <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Visibility</span>
            </div>
            <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
              {formatVisibility(weather.visibility || 0)}
            </span>
          </div>

          {/* Pressure */}
          {weather.pressure && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="h-5 w-5 text-green-500" />
                <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Pressure</span>
              </div>
              <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
                {formatPressure(weather.pressure)}
              </span>
            </div>
          )}

          {/* Cloud Coverage */}
          {weather.clouds && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="h-5 w-5 text-gray-400" />
                <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Clouds</span>
              </div>
              <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
                {weather.clouds}%
              </span>
            </div>
          )}

          {/* Sunrise and Sunset */}
          {(weather.sunrise || weather.sunset) && (
            <div className="grid grid-cols-2 gap-4 pt-2 border-t">
              {weather.sunrise && (
                <div className="flex items-center gap-2">
                  <Sunrise className="h-4 w-4 text-orange-500" />
                  <div>
                    <div className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Sunrise</div>
                    <div className={`font-medium ${compact ? "text-xs" : "text-sm"}`}>
                      {formatTime(weather.sunrise)}
                    </div>
                  </div>
                </div>
              )}
              {weather.sunset && (
                <div className="flex items-center gap-2">
                  <Sunset className="h-4 w-4 text-red-500" />
                  <div>
                    <div className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Sunset</div>
                    <div className={`font-medium ${compact ? "text-xs" : "text-sm"}`}>
                      {formatTime(weather.sunset)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}

export default EnhancedWeatherCard
