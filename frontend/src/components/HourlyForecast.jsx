import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip'
import { Thermometer, Droplets, Wind, Clock } from 'lucide-react'

const HourlyForecast = ({ hourlyData, location }) => {
  if (!hourlyData || !hourlyData.hourly) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Hourly Forecast</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No hourly forecast data available</p>
        </CardContent>
      </Card>
    )
  }

  const formatTime = (timeString) => {
    return new Date(timeString).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      hour12: true 
    })
  }

  const formatTemperature = (temp) => `${Math.round(temp)}°C`
  const formatWindSpeed = (speed) => `${speed} km/h`

  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500" />
            Hourly Forecast - {location}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="flex gap-4 min-w-max">
              {hourlyData.hourly.slice(0, 24).map((hour, index) => (
                <Tooltip key={index}>
                  <TooltipTrigger asChild>
                    <div className="text-center p-3 border dark:border-gray-600 rounded-lg cursor-help hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors min-w-[80px]">
                      <div className="font-medium text-sm text-gray-600 dark:text-gray-300">
                        {formatTime(hour.time)}
                      </div>
                      <div className="text-lg font-bold mt-1 dark:text-white">
                        {formatTemperature(hour.temperature.celsius)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 capitalize">
                        {hour.weather.description}
                      </div>
                      {hour.pop > 0 && (
                        <div className="text-xs text-blue-600 mt-1">
                          {Math.round(hour.pop * 100)}%
                        </div>
                      )}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <div className="space-y-2">
                      <div className="font-semibold">
                        {new Date(hour.time).toLocaleString('en-US', { 
                          weekday: 'long', 
                          month: 'short', 
                          day: 'numeric',
                          hour: 'numeric',
                          hour12: true
                        })}
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <Thermometer className="h-4 w-4 text-red-500" />
                          <span>Temp: {formatTemperature(hour.temperature.celsius)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Thermometer className="h-4 w-4 text-orange-500" />
                          <span>Feels like: {formatTemperature(hour.feels_like.celsius)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Droplets className="h-4 w-4 text-blue-500" />
                          <span>Humidity: {hour.humidity}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Wind className="h-4 w-4 text-gray-500" />
                          <span>Wind: {formatWindSpeed(hour.wind.speed)}</span>
                        </div>
                        {hour.pop > 0 && (
                          <div className="text-blue-600 font-medium">
                            Rain chance: {Math.round(hour.pop * 100)}%
                          </div>
                        )}
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}

export default HourlyForecast
