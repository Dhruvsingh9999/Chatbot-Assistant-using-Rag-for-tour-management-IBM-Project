import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import HotelsList from './HotelsList'
import TransportList from './TransportList'

function ItineraryDisplay({ itinerary, user, onNewTrip }) {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('itinerary')
  const [downloading, setDownloading] = useState(false)

  if (!itinerary || !itinerary.itinerary) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">No itinerary data available</p>
        </div>
      </div>
    )
  }

  const itineraryData = itinerary.itinerary
  const hotels = itinerary.hotels || []
  const transport = itinerary.transport || []
  const places = itinerary.places || []
  const food = itinerary.food || []

  const handleDownloadPdf = () => {
    // Showcase-only: use the browser's print to let user save as PDF
    try {
      setDownloading(true)
      // Small delay so button state can update before print dialog opens
      setTimeout(() => {
        window.print()
        setDownloading(false)
      }, 50)
    } catch (e) {
      setDownloading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <button
                onClick={() => navigate('/dashboard')}
                className="mb-4 text-gray-600 hover:text-gray-800 transition"
              >
                ← Back to Dashboard
              </button>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Your Travel Itinerary
              </h1>
              <p className="text-gray-600">{itineraryData.summary}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 ml-4">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-4 py-2 bg-white text-indigo-700 border border-indigo-200 rounded-lg hover:bg-indigo-50 text-sm font-medium shadow-sm"
                disabled={downloading}
              >
                {downloading ? 'Preparing PDF…' : 'Download / Print as PDF'}
              </button>
              {onNewTrip && (
                <button
                  onClick={() => {
                    onNewTrip()
                    navigate('/trip')
                  }}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                >
                  Plan New Trip
                </button>
              )}
            </div>
          </div>
        </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="flex flex-wrap border-b">
          <button
            onClick={() => setActiveTab('itinerary')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'itinerary'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Itinerary
          </button>
          <button
            onClick={() => setActiveTab('hotels')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'hotels'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Hotels ({hotels.length})
          </button>
          <button
            onClick={() => setActiveTab('transport')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'transport'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Transport ({transport.length})
          </button>
          <button
            onClick={() => setActiveTab('places')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'places'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Places ({places.length})
          </button>
          <button
            onClick={() => setActiveTab('food')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'food'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Food ({food.length})
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'itinerary' && (
          <div className="space-y-6">
            {/* Days */}
            {itineraryData.days && itineraryData.days.map((day, index) => (
              <div key={index} className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <div className="bg-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold mr-4">
                    {day.day}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">{day.date}</h2>
                </div>

                {/* Activities */}
                {day.activities && day.activities.map((activity, actIndex) => (
                  <div key={actIndex} className="mb-4 pl-14 border-l-2 border-indigo-200">
                    <div className="flex items-start">
                      <span className="font-semibold text-indigo-600 mr-3 min-w-[60px]">
                        {activity.time}
                      </span>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{activity.activity}</h3>
                        <p className="text-gray-600 text-sm mt-1">{activity.description}</p>
                        {activity.location && (
                          <p className="text-gray-500 text-xs mt-1">📍 {activity.location}</p>
                        )}
                        {activity.estimated_cost && (
                          <p className="text-indigo-600 text-sm mt-1">
                            ₹{activity.estimated_cost.toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Accommodation & Meals */}
                <div className="mt-4 pl-14 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-3 rounded">
                    <p className="text-xs text-gray-600 mb-1">Accommodation</p>
                    <p className="font-medium text-gray-800">{day.accommodation}</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded">
                    <p className="text-xs text-gray-600 mb-1">Meals</p>
                    <p className="font-medium text-gray-800">
                      {Array.isArray(day.meals) ? day.meals.join(', ') : day.meals}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* Safety Tips & Packing List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {itineraryData.safety_tips && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">🛡️ Safety Tips</h3>
                  <ul className="space-y-2">
                    {itineraryData.safety_tips.map((tip, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-indigo-600 mr-2">•</span>
                        <span className="text-gray-700">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {itineraryData.packing_list && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">🎒 Packing List</h3>
                  <ul className="space-y-2">
                    {itineraryData.packing_list.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-indigo-600 mr-2">✓</span>
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Budget Breakdown */}
            {itineraryData.budget_breakdown && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">💰 Budget Breakdown</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Object.entries(itineraryData.budget_breakdown).map(([key, value]) => (
                    <div key={key} className="bg-gray-50 p-3 rounded">
                      <p className="text-xs text-gray-600 mb-1 capitalize">{key.replace('_', ' ')}</p>
                      <p className="font-bold text-indigo-600">₹{value.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'hotels' && <HotelsList hotels={hotels} user={user} />}
        {activeTab === 'transport' && <TransportList transport={transport} user={user} />}
        
        {activeTab === 'places' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Places to Visit</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {places.map((place) => (
                <div key={place.id} className="border rounded-lg p-4 hover:shadow-md transition">
                  <h3 className="font-semibold text-gray-800">{place.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{place.type}</p>
                  <p className="text-sm text-gray-500 mt-1">⭐ {place.rating}</p>
                  <p className="text-sm text-indigo-600 mt-1">₹{place.entry_fee}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'food' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Food Recommendations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {food.map((restaurant) => (
                <div key={restaurant.id} className="border rounded-lg p-4 hover:shadow-md transition">
                  <h3 className="font-semibold text-gray-800">{restaurant.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{restaurant.cuisine}</p>
                  <p className="text-sm text-gray-500 mt-1">⭐ {restaurant.rating}</p>
                  <p className="text-sm text-indigo-600 mt-1">₹{restaurant.price_range}</p>
                  <p className="text-xs text-gray-500 mt-1">{restaurant.specialty}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

export default ItineraryDisplay

