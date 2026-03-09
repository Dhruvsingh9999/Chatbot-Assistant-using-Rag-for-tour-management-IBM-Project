// Utility functions for managing recent activities

const STORAGE_KEY = 'recentActivities'
const MAX_ACTIVITIES = 5

export const getRecentActivities = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Error loading recent activities:', error)
    return []
  }
}

export const addRecentActivity = (activity) => {
  try {
    let activities = getRecentActivities()
    
    // Remove duplicate if exists (same type, from, to)
    activities = activities.filter(
      a => !(a.type === activity.type && 
             a.from === activity.from && 
             a.to === activity.to)
    )
    
    // Add new activity at the beginning
    activities.unshift({
      ...activity,
      timestamp: new Date().toISOString()
    })
    
    // Keep only the 5 most recent
    if (activities.length > MAX_ACTIVITIES) {
      activities = activities.slice(0, MAX_ACTIVITIES)
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities))
    
    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('recentActivityUpdated', { detail: activities }))
    
    return activities
  } catch (error) {
    console.error('Error saving recent activity:', error)
    return getRecentActivities()
  }
}

export const clearRecentActivities = () => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing recent activities:', error)
  }
}

