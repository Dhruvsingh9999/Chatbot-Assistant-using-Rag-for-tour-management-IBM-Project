import { useState, useEffect } from 'react'
import { getRecentActivities } from '../utils/recentActivity'

function RecentActivity({ onUseActivity }) {
  const [activities, setActivities] = useState([])

  useEffect(() => {
    // Load activities from localStorage
    const loadActivities = () => {
      const recent = getRecentActivities()
      setActivities(recent)
    }
    
    loadActivities()
    
    // Listen for storage changes (when activities are added from other components)
    const handleStorageChange = () => {
      loadActivities()
    }
    
    // Listen for custom event when activities are updated
    const handleActivityUpdate = () => {
      loadActivities()
    }
    
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('recentActivityUpdated', handleActivityUpdate)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('recentActivityUpdated', handleActivityUpdate)
    }
  }, [])

  const getActivityIcon = (type) => {
    switch (type) {
      case 'flight':
        return '✈️'
      case 'train':
        return '🚂'
      case 'bus':
        return '🚌'
      case 'hotel':
        return '🏨'
      case 'route':
        return '🗺️'
      default:
        return '📍'
    }
  }

  const getActivityColor = (type) => {
    switch (type) {
      case 'flight':
        return 'bg-purple-500 hover:bg-purple-600'
      case 'train':
        return 'bg-blue-500 hover:bg-blue-600'
      case 'bus':
        return 'bg-green-500 hover:bg-green-600'
      case 'hotel':
        return 'bg-pink-500 hover:bg-pink-600'
      case 'route':
        return 'bg-indigo-500 hover:bg-indigo-600'
      default:
        return 'bg-gray-500 hover:bg-gray-600'
    }
  }

  const formatActivityTitle = (activity) => {
    if (activity.type === 'route') {
      return `${activity.from} → ${activity.to}`
    }
    if (activity.type === 'hotel') {
      return `Hotel: ${activity.item_name || activity.from}`
    }
    if (activity.from && activity.to) {
      return `${activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}: ${activity.from} → ${activity.to}`
    }
    return `${activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}: ${activity.item_name || activity.from || 'Booking'}`
  }

  const handleUseAgain = (activity) => {
    if (onUseActivity) {
      onUseActivity(activity)
    }
  }

  if (activities.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Activity</h2>
        <div className="text-center py-8 text-gray-500">
          <p className="text-lg">No recent activity</p>
          <p className="text-sm mt-2">Your recent bookings and searches will appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Activity</h2>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
          >
            <div className="flex items-center flex-1 min-w-0">
              <span className="text-3xl mr-4 flex-shrink-0">{getActivityIcon(activity.type)}</span>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate">{formatActivityTitle(activity)}</h3>
                <p className="text-sm text-gray-600">
                  {activity.transaction_id ? `Paid ₹${activity.amount?.toLocaleString() || '0'}` : 'Recently searched'}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleUseAgain(activity)}
              className={`px-4 py-2 ${getActivityColor(activity.type)} text-white rounded-lg transition flex-shrink-0 ml-4`}
            >
              Use Again
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RecentActivity
