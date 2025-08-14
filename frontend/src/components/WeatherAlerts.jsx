import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { AlertTriangle, Clock, MapPin } from 'lucide-react'

const WeatherAlerts = ({ alertsData, location }) => {
  if (!alertsData || !alertsData.alerts || alertsData.alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-green-500" />
            Weather Alerts - {location}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <AlertTriangle className="h-12 w-12 text-green-300 dark:text-green-600 mx-auto mb-2" />
            <p className="text-green-600 dark:text-green-400 font-medium">No active weather alerts</p>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Weather conditions are normal</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          Weather Alerts - {location} ({alertsData.alerts.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {alertsData.alerts.map((alert, index) => (
            <div key={index} className="border border-red-200 dark:border-red-800 rounded-lg p-4 bg-red-50 dark:bg-red-900/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-red-800 dark:text-red-300">{alert.event}</h4>
                    <span className="text-xs bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200 px-2 py-1 rounded-full">
                      {alert.sender}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300 mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>Start: {formatDateTime(alert.start)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>End: {formatDateTime(alert.end)}</span>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 dark:text-gray-200 text-sm leading-relaxed">
                    {alert.description}
                  </p>
                  
                  {alert.tags && alert.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {alert.tags.map((tag, tagIndex) => (
                        <span 
                          key={tagIndex}
                          className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default WeatherAlerts
