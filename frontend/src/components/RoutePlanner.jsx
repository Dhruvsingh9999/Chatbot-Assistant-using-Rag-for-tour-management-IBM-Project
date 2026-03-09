import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { cityImages, defaultCityImage } from '../config/cityImages'
import { cityCoordinates, indiaCenter, indiaZoom } from '../config/cityCoordinates'
import { addRecentActivity } from '../utils/recentActivity'

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

// Custom icons
const createCustomIcon = (color, icon) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background-color: ${color}; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); font-size: 20px;">${icon}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  })
}

const flightIcon = createCustomIcon('#9333ea', '✈️')
const trainIcon = createCustomIcon('#3b82f6', '🚂')
const cityIcon = createCustomIcon('#10b981', '📍')
const destinationIcon = createCustomIcon('#ef4444', '🎯')

function RoutePlanner() {
  const [startingPoint, setStartingPoint] = useState('')
  const [destination, setDestination] = useState('')
  const [transportMode, setTransportMode] = useState('Public Transit')
  const [routeDetails, setRouteDetails] = useState(null)

  // Listen for "Use Again" events from RecentActivity
  useEffect(() => {
    const handleUseActivity = (event) => {
      const activity = event.detail
      if (activity.type === 'route' || !activity.type) {
        setStartingPoint(activity.from || '')
        setDestination(activity.to || '')
        if (activity.transportMode) {
          setTransportMode(activity.transportMode)
        }
      }
    }

    window.addEventListener('useRouteActivity', handleUseActivity)
    return () => {
      window.removeEventListener('useRouteActivity', handleUseActivity)
    }
  }, [])

  const getCityCoordinates = (cityName) => {
    // Try to find city coordinates
    for (const [city, coords] of Object.entries(cityCoordinates)) {
      if (cityName.toLowerCase().includes(city.toLowerCase()) || 
          city.toLowerCase().includes(cityName.toLowerCase())) {
        return coords
      }
    }
    return cityCoordinates['Delhi'] // Default to Delhi
  }

  const getCityImage = (cityName) => {
    // Try to find city image, use default if not found
    for (const [city, image] of Object.entries(cityImages)) {
      if (cityName.toLowerCase().includes(city.toLowerCase()) || 
          city.toLowerCase().includes(cityName.toLowerCase())) {
        return image
      }
    }
    return defaultCityImage
  }

  // Calculate distance between two coordinates using Haversine formula (in km)
  const calculateDistance = (coord1, coord2) => {
    const [lat1, lon1] = coord1
    const [lat2, lon2] = coord2
    
    const R = 6371 // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const distance = R * c
    
    return distance
  }

  // Calculate duration based on transport type and distance
  const calculateDuration = (type, distance) => {
    // Average speeds in km/h
    const speeds = {
      flight: 800, // km/h
      train: 60,   // km/h
      bus: 50,     // km/h
      default: 40  // km/h
    }
    
    const speed = speeds[type] || speeds.default
    const hours = distance / speed
    return hours
  }

  // Calculate total distance and duration from route segments
  const calculateRouteMetrics = (segments) => {
    let totalDistance = 0
    let totalDuration = 0 // in hours
    
    segments.forEach(segment => {
      if (segment.type === 'flight' || segment.type === 'train') {
        const [start, end] = segment.coordinates
        const distance = calculateDistance(start, end)
        const duration = calculateDuration(segment.type, distance)
        
        totalDistance += distance
        totalDuration += duration
      }
    })
    
    return { totalDistance, totalDuration }
  }

  // Generate route segments with actual coordinates
  const generateRouteSegments = (start, dest) => {
    const startCoords = getCityCoordinates(start)
    const destCoords = getCityCoordinates(dest)
    
    // Sample route: Start -> Flight to Mumbai -> Train to Destination
    // If destination is close to Mumbai, skip the train segment
    const mumbaiCoords = cityCoordinates['Mumbai'] || [19.0760, 72.8777]
    const useIntermediate = start.toLowerCase() !== 'mumbai' && dest.toLowerCase() !== 'mumbai'
    
    if (useIntermediate) {
      return [
        {
          type: 'city',
          from: start,
          to: start,
          name: start,
          coordinates: startCoords,
          position: 0
        },
        {
          type: 'flight',
          from: start,
          to: 'Mumbai',
          name: `${start} → Mumbai`,
          coordinates: [startCoords, mumbaiCoords],
          position: 1
        },
        {
          type: 'city',
          from: 'Mumbai',
          to: 'Mumbai',
          name: 'Mumbai',
          coordinates: mumbaiCoords,
          position: 2
        },
        {
          type: 'train',
          from: 'Mumbai',
          to: dest,
          name: `Mumbai → ${dest}`,
          coordinates: [mumbaiCoords, destCoords],
          position: 3
        },
        {
          type: 'destination',
          from: dest,
          to: dest,
          name: dest,
          coordinates: destCoords,
          position: 4
        }
      ]
    } else {
      // Direct route
      return [
        {
          type: 'city',
          from: start,
          to: start,
          name: start,
          coordinates: startCoords,
          position: 0
        },
        {
          type: 'flight',
          from: start,
          to: dest,
          name: `${start} → ${dest}`,
          coordinates: [startCoords, destCoords],
          position: 1
        },
        {
          type: 'destination',
          from: dest,
          to: dest,
          name: dest,
          coordinates: destCoords,
          position: 2
        }
      ]
    }
  }

  const handleFindRoute = () => {
    if (!startingPoint || !destination) {
      alert('Please enter both starting point and destination')
      return
    }
    
    // Generate route segments with coordinates
    const segments = generateRouteSegments(startingPoint, destination)
    
    // Generate steps based on segments
    const steps = segments.map((segment, index) => {
      if (segment.type === 'city') {
        return `Start at ${segment.name}`
      } else if (segment.type === 'flight') {
        return `Take flight from ${segment.from} to ${segment.to}`
      } else if (segment.type === 'train') {
        return `Take train from ${segment.from} to ${segment.to}`
      } else if (segment.type === 'destination') {
        return `Reach destination: ${segment.name}`
      }
      return ''
    }).filter(step => step !== '')
    
    // Calculate actual distance and duration
    const { totalDistance, totalDuration } = calculateRouteMetrics(segments)
    
    // Format distance
    let distanceText = ''
    if (totalDistance >= 1000) {
      distanceText = `${(totalDistance / 1000).toFixed(1)} km`
    } else {
      distanceText = `${Math.round(totalDistance)} km`
    }
    
    // Format duration
    let durationText = ''
    if (totalDuration >= 24) {
      const days = Math.floor(totalDuration / 24)
      const hours = Math.round(totalDuration % 24)
      durationText = days > 0 ? `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours !== 1 ? 's' : ''}` : `${hours} hours`
    } else if (totalDuration >= 1) {
      const hours = Math.floor(totalDuration)
      const minutes = Math.round((totalDuration - hours) * 60)
      if (minutes > 0) {
        durationText = `${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`
      } else {
        durationText = `${hours} hour${hours !== 1 ? 's' : ''}`
      }
    } else {
      const minutes = Math.round(totalDuration * 60)
      durationText = `${minutes} minute${minutes !== 1 ? 's' : ''}`
    }
    
    setRouteDetails({
      distance: distanceText,
      duration: durationText,
      segments: segments,
      steps: steps
    })

    // Save to recent activities
    const transportTypes = segments
      .filter(s => s.type === 'flight' || s.type === 'train' || s.type === 'bus')
      .map(s => s.type)
    
    // Determine primary transport type
    let primaryType = 'route'
    if (transportTypes.includes('flight')) {
      primaryType = 'flight'
    } else if (transportTypes.includes('train')) {
      primaryType = 'train'
    } else if (transportTypes.includes('bus')) {
      primaryType = 'bus'
    }

    addRecentActivity({
      type: primaryType,
      from: startingPoint,
      to: destination,
      transportMode: transportMode
    })
  }

  // Calculate map bounds to fit all route points
  const getMapBounds = () => {
    if (!routeDetails || !routeDetails.segments) return null
    
    const allCoords = []
    routeDetails.segments.forEach(segment => {
      if (Array.isArray(segment.coordinates[0])) {
        // It's a polyline (route segment)
        allCoords.push(...segment.coordinates)
      } else {
        // It's a single point (city)
        allCoords.push(segment.coordinates)
      }
    })
    
    if (allCoords.length === 0) return null
    
    const lats = allCoords.map(coord => coord[0])
    const lngs = allCoords.map(coord => coord[1])
    
    return [
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)]
    ]
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center mb-6">
        <span className="text-2xl mr-2">🗺️</span>
        <h2 className="text-2xl font-bold text-gray-800">Route Planner</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <span className="text-red-500 mr-1">📍</span>
            Starting Point
          </label>
          <input
            type="text"
            value={startingPoint}
            onChange={(e) => setStartingPoint(e.target.value)}
            placeholder="e.g., Delhi"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <span className="text-red-500 mr-1">📍</span>
            Destination
          </label>
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g., Pune"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <span className="mr-1">🚌</span>
            Transport Mode
          </label>
          <select
            value={transportMode}
            onChange={(e) => setTransportMode(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          >
            <option>Public Transit</option>
            <option>Driving</option>
            <option>Walking</option>
            <option>Cycling</option>
          </select>
        </div>

        <button
          onClick={handleFindRoute}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center"
        >
          <span className="mr-2">🗺️</span>
          Find Route
        </button>

        {routeDetails ? (
          <div className="mt-6 space-y-4">
            {/* Route Map */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-4">Route Map</h3>
              <div className="w-full h-96 rounded-lg overflow-hidden border-2 border-gray-200">
                <MapContainer
                  center={indiaCenter}
                  zoom={indiaZoom}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={true}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  
                  {routeDetails.segments && routeDetails.segments.map((segment, index) => {
                    if (segment.type === 'flight' || segment.type === 'train') {
                      // Calculate midpoint for icon placement
                      const [start, end] = segment.coordinates
                      const midpoint = [
                        (start[0] + end[0]) / 2,
                        (start[1] + end[1]) / 2
                      ]
                      const color = segment.type === 'flight' ? '#9333ea' : '#3b82f6'
                      const weight = segment.type === 'flight' ? 4 : 3
                      const dashArray = segment.type === 'flight' ? '10, 10' : '5, 5'
                      const transportIcon = segment.type === 'flight' ? flightIcon : trainIcon
                      
                      return (
                        <div key={index}>
                          <Polyline
                            positions={segment.coordinates}
                            color={color}
                            weight={weight}
                            dashArray={dashArray}
                          />
                          {/* Transport icon marker at midpoint */}
                          <Marker
                            position={midpoint}
                            icon={transportIcon}
                          >
                            <Popup>
                              <div className="text-center">
                                <div className="text-3xl mb-2">
                                  {segment.type === 'flight' ? '✈️' : '🚂'}
                                </div>
                                <p className="font-semibold text-sm">{segment.name}</p>
                                <p className="text-xs text-gray-600 mt-1">
                                  {segment.type === 'flight' ? 'Flight Route' : 'Train Route'}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  From: {segment.from} → To: {segment.to}
                                </p>
                              </div>
                            </Popup>
                          </Marker>
                        </div>
                      )
                    } else {
                      // Draw marker for cities with image popup
                      const icon = segment.type === 'destination' ? destinationIcon : cityIcon
                      const cityImg = getCityImage(segment.name)
                      
                      return (
                        <Marker
                          key={index}
                          position={segment.coordinates}
                          icon={icon}
                        >
                          <Popup className="custom-popup" maxWidth={350}>
                            <div className="text-center">
                              <img
                                src={cityImg}
                                alt={segment.name}
                                className="w-full h-48 object-cover rounded-lg mb-3 shadow-md"
                                onError={(e) => {
                                  e.target.src = 'https://via.placeholder.com/350x200?text=' + encodeURIComponent(segment.name)
                                }}
                              />
                              <p className="font-bold text-lg mt-2 text-gray-800">{segment.name}</p>
                              <p className="text-sm text-gray-600 mt-1">
                                {segment.type === 'destination' ? '🎯 Destination' : '📍 City'}
                              </p>
                            </div>
                          </Popup>
                        </Marker>
                      )
                    }
                  })}
                </MapContainer>
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-xs">
                <div className="flex items-center">
                  <span className="w-4 h-4 bg-purple-500 rounded-full mr-2"></span>
                  <span>Flight</span>
                </div>
                <div className="flex items-center">
                  <span className="w-4 h-4 bg-blue-500 rounded-full mr-2"></span>
                  <span>Train</span>
                </div>
                <div className="flex items-center">
                  <span className="w-4 h-4 bg-green-500 rounded-full mr-2"></span>
                  <span>City</span>
                </div>
                <div className="flex items-center">
                  <span className="w-4 h-4 bg-red-500 rounded-full mr-2"></span>
                  <span>Destination</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Click on route lines or markers to see details</p>
            </div>

            {/* Route Details */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">Route Details</h3>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Distance:</strong> {routeDetails.distance} | <strong>Duration:</strong> {routeDetails.duration}
              </p>
              <ul className="space-y-1 text-sm text-gray-700">
                {routeDetails.steps.map((step, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-indigo-600 mr-2">{index + 1}.</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="mt-6 p-8 bg-gray-50 rounded-lg text-center">
            <span className="text-4xl mb-2 block">🗺️</span>
            <p className="text-gray-600 text-sm">
              Enter locations and select transport mode to see route details
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default RoutePlanner
