import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { History, Thermometer, Calendar } from 'lucide-react'

const WeatherHistory = ({ historyData, location }) => {
  if (!historyData || !historyData.history || historyData.history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-blue-500" />
            Weather History - {location}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <History className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-gray-600 dark:text-gray-300 font-medium">No historical data available</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Weather history will appear here as you check locations</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const formatTemperature = (temp) => `${Math.round(temp)}°C`

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5 text-blue-500" />
          Weather History - {location} ({historyData.total_records})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {historyData.history.slice(0, 10).map((record, index) => (
            <div key={index} className="border dark:border-gray-600 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    {formatDateTime(record.timestamp)}
                  </span>
                </div>
                <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
                  {record.type}
                </span>
              </div>
              
              {record.data && record.data.current && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div className="flex items-center gap-1">
                    <Thermometer className="h-4 w-4 text-red-500" />
                    <span>
                      {formatTemperature(record.data.current.temperature?.celsius || 0)}°C
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-blue-500">💧</span>
                    <span>{record.data.current.humidity || 0}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500">💨</span>
                    <span>{record.data.current.wind?.speed || 0} km/h</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-purple-500">👁</span>
                    <span>{record.data.current.visibility ? (record.data.current.visibility / 1000).toFixed(1) : 0} km</span>
                  </div>
                </div>
              )}
              
              {record.data && record.data.current && record.data.current.weather && (
                <div className="mt-2 text-sm text-gray-600 dark:text-gray-300 capitalize">
                  {record.data.current.weather.description}
                </div>
              )}
            </div>
          ))}
        </div>
        
        {historyData.total_records > 10 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Showing 10 of {historyData.total_records} records
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default WeatherHistory
