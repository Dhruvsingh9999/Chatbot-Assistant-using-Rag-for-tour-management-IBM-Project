import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

function TripForm({ user, onItineraryGenerated }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fromWhere: '',
    whereTo: '',
    departureDate: '',
    returnDate: '',
    days: '',
    budget: '',
    travelers: '',
    travelPreference: 'Any (Flight/Train/Bus)'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [authStatus, setAuthStatus] = useState(user ? '' : 'Not authenticated')
  const [previousPlans, setPreviousPlans] = useState([])
  const [loadingPlans, setLoadingPlans] = useState(false)

  const fetchPreviousPlans = async () => {
    if (!user?.id) return
    try {
      setLoadingPlans(true)
      const res = await fetch(`/api/trip/user/${user.id}`)
      if (!res.ok) {
        throw new Error('Failed to load previous plans')
      }
      const data = await res.json()
      setPreviousPlans(Array.isArray(data.plans) ? data.plans : [])
    } catch (e) {
      // Silent fail – history is just a nice-to-have
      setPreviousPlans([])
    } finally {
      setLoadingPlans(false)
    }
  }

  useEffect(() => {
    fetchPreviousPlans()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!user) {
      setAuthStatus('Not authenticated')
      return
    }

    setLoading(true)
    setError('')
    setAuthStatus('')

    // Calculate days from dates if not provided
    let days = formData.days
    if (!days && formData.departureDate && formData.returnDate) {
      const depDate = new Date(formData.departureDate)
      const retDate = new Date(formData.returnDate)
      const diffTime = Math.abs(retDate - depDate)
      days = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    }

    try {
      const response = await axios.post('/api/trip/plan', {
        user_id: user.id,
        destination: formData.whereTo || formData.fromWhere,
        budget: parseFloat(formData.budget),
        people: parseInt(formData.travelers || formData.people || 1),
        days: parseInt(days || 1)
      })

      if (response.data.data) {
        onItineraryGenerated(response.data.data)
        // Refresh previous plans so the new one appears in history
        fetchPreviousPlans()
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate itinerary')
    } finally {
      setLoading(false)
    }
  }

  const handleUsePreviousPlan = async (planId) => {
    try {
      const res = await fetch(`/api/trip/plan/${planId}`)
      if (!res.ok) {
        throw new Error('Failed to load saved plan')
      }
      const data = await res.json()
      if (data.plan?.itinerary) {
        onItineraryGenerated(data.plan.itinerary)
        navigate('/trip')
      }
    } catch (e) {
      setError('Unable to open saved plan. Please generate a new one.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="flex items-center mb-6">
            <button
              onClick={() => navigate('/dashboard')}
              className="mr-4 text-gray-600 hover:text-gray-800 transition"
            >
              ← Back to Dashboard
            </button>
          </div>
          
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Plan Your Perfect Trip
            </h2>
            <p className="text-gray-600">
              Tell us about your dream vacation and we'll create a personalized itinerary.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* From Where */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="text-xl mr-2">🚀</span>
                  From Where?
                </label>
                <input
                  type="text"
                  name="fromWhere"
                  value={formData.fromWhere}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., Delhi"
                />
              </div>

              {/* Where to */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="text-xl mr-2">✈️</span>
                  Where to?
                </label>
                <input
                  type="text"
                  name="whereTo"
                  value={formData.whereTo}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., Darjeeling"
                />
              </div>

              {/* Departure Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="text-xl mr-2">📅</span>
                  Departure Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    name="departureDate"
                    value={formData.departureDate}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition pr-10"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">📅</span>
                </div>
              </div>

              {/* Return Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="text-xl mr-2">📅</span>
                  Return Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    name="returnDate"
                    value={formData.returnDate}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition pr-10"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">📅</span>
                </div>
              </div>

              {/* Number of Days */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="text-xl mr-2">📅</span>
                  Number of Days
                </label>
                <input
                  type="number"
                  name="days"
                  value={formData.days}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., 5"
                />
              </div>

              {/* Budget */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="text-xl mr-2">💰</span>
                  Budget (₹)
                </label>
                <input
                  type="number"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., 20000"
                />
              </div>

              {/* Travelers */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="text-xl mr-2">👥</span>
                  Travelers
                </label>
                <input
                  type="number"
                  name="travelers"
                  value={formData.travelers}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., 1"
                />
              </div>

              {/* Travel Preference */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="text-xl mr-2">🚗</span>
                  Travel Preference
                </label>
                <div className="relative">
                  <select
                    name="travelPreference"
                    value={formData.travelPreference}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition appearance-none pr-10"
                  >
                    <option>Any (Flight/Train/Bus)</option>
                    <option>Flight Only</option>
                    <option>Train Only</option>
                    <option>Bus Only</option>
                    <option>Flight or Train</option>
                    <option>Train or Bus</option>
                  </select>
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">▼</span>
                </div>
              </div>
            </div>

            {/* Auth Status */}
            {authStatus && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {authStatus}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg font-semibold text-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Your Itinerary...
                </>
              ) : (
                <>
                  Generate Travel Plan <span className="ml-2">✨</span>
                </>
              )}
            </button>
          </form>

          {/* Previous trip plans (history) */}
          <div className="mt-10 border-t border-gray-100 pt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-semibold text-gray-800">
                Previous trip plans
              </h3>
              {loadingPlans && (
                <span className="text-xs text-gray-500">Loading...</span>
              )}
            </div>
            {previousPlans.length === 0 && !loadingPlans && (
              <p className="text-sm text-gray-500">
                You don&apos;t have any saved plans yet. Generate a trip to see it here.
              </p>
            )}
            {previousPlans.length > 0 && (
              <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                {previousPlans.slice(0, 6).map((plan) => (
                  <div
                    key={plan.id}
                    className="border border-gray-200 rounded-xl p-4 flex items-start justify-between hover:shadow-md transition cursor-pointer"
                    onClick={() => handleUsePreviousPlan(plan.id)}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {plan.destination}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {plan.days} days • {plan.people} traveller
                        {plan.people > 1 ? 's' : ''}
                      </p>
                      <p className="text-xs text-indigo-600 mt-1">
                        Budget: ₹{plan.budget?.toLocaleString?.() || plan.budget}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="text-xs px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full font-medium"
                    >
                      View plan
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TripForm

