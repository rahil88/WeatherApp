import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip'
import { MapPin, Thermometer, Droplets, Wind, Eye, Sun, Cloud, CloudRain, CloudLightning, Snowflake } from 'lucide-react'

const WeatherCard = ({ weather, location, compact = false }) => {
  const formatTemperature = (temp) => `${Math.round(temp)}°C`
  const formatHumidity = (humidity) => `${humidity}%`
  const formatWindSpeed = (speed) => `${speed} km/h`
  const formatVisibility = (visibility) => `${(visibility / 1000).toFixed(1)} km`

  const getWeatherIcon = (description) => {
    const desc = description?.toLowerCase() || ''
    
    if (desc.includes('clear') || desc.includes('sun')) {
      return <Sun className="w-8 h-8 text-yellow-500" />
    } else if (desc.includes('cloud') && desc.includes('rain')) {
      return <CloudRain className="w-8 h-8 text-blue-500" />
    } else if (desc.includes('thunder') || desc.includes('lightning')) {
      return <CloudLightning className="w-8 h-8 text-yellow-600" />
    } else if (desc.includes('snow')) {
      return <Snowflake className="w-8 h-8 text-blue-300" />
    } else if (desc.includes('cloud')) {
      return <Cloud className="w-8 h-8 text-gray-500" />
    } else {
      return <Sun className="w-8 h-8 text-yellow-500" />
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
        {weather.description && (
          <div className="flex items-center justify-center mb-3">
            <div className="text-center">
              {getWeatherIcon(weather.description)}
              <p className={`text-muted-foreground capitalize mt-1 ${compact ? "text-xs" : "text-sm"}`}>
                {weather.description}
              </p>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Thermometer className="h-5 w-5 text-red-500 cursor-help" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Current temperature in Celsius</p>
              </TooltipContent>
            </Tooltip>
            <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Temperature</span>
          </div>
          <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
            {formatTemperature(weather.temperature)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplets className="h-5 w-5 text-blue-500" />
            <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Humidity</span>
          </div>
          <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
            {formatHumidity(weather.humidity)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wind className="h-5 w-5 text-gray-500" />
            <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Wind Speed</span>
          </div>
          <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
            {formatWindSpeed(weather.windSpeed)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-purple-500" />
            <span className={`text-muted-foreground ${compact ? "text-xs" : "text-sm"}`}>Visibility</span>
          </div>
          <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>
            {formatVisibility(weather.visibility)}
          </span>
        </div>


      </CardContent>
      </Card>
    </TooltipProvider>
  )
}

export default WeatherCard
