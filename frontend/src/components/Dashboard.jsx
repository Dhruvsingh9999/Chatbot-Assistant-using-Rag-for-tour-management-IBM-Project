import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import QuickActions from './QuickActions'
import RoutePlanner from './RoutePlanner'
import FlightStatus from './FlightStatus'
import TrainBooking from './TrainBooking'
import RecentActivity from './RecentActivity'
import TravelChatbot from './TravelChatbot'
import TransportBooking from './TransportBooking'
import HotelSearch from './HotelSearch'
import TransactionHistory from './TransactionHistory'

function Dashboard({ user, onLogout }) {
  const [activeSection, setActiveSection] = useState('dashboard')
  const navigate = useNavigate()
  const [apiKey, setApiKey] = useState('')
  const [apiKeyStatus, setApiKeyStatus] = useState('')
  const [isSavingKey, setIsSavingKey] = useState(false)
  const [theme, setTheme] = useState('light')
  const [language, setLanguage] = useState('en')
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
  })
  const [preferences, setPreferences] = useState({
    defaultCurrency: 'INR',
    defaultPaymentMethod: 'upi',
    seatPreference: 'any',
  })

  const handlePlanNewTrip = () => {
    navigate('/trip')
  }

  const handleBookFlights = () => {
    setActiveSection('flights')
  }

  const handleBookBuses = () => {
    setActiveSection('buses')
  }

  const handleBookHotels = () => {
    setActiveSection('hotels')
  }

  const handleUseActivity = (activity) => {
    // Switch to appropriate section based on activity type
    if (activity.type === 'flight') {
      setActiveSection('flights')
    } else if (activity.type === 'train') {
      setActiveSection('trains')
    } else if (activity.type === 'bus') {
      setActiveSection('buses')
    } else if (activity.type === 'hotel') {
      setActiveSection('hotels')
    } else {
      // For route, stay on dashboard and pre-fill RoutePlanner
      setActiveSection('dashboard')
      // Trigger RoutePlanner to use this activity
      window.dispatchEvent(new CustomEvent('useRouteActivity', { detail: activity }))
    }
  }

  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) {
      setApiKeyStatus({ type: 'error', message: 'Please enter an API key' })
      return
    }

    setIsSavingKey(true)
    setApiKeyStatus('')

    try {
      const response = await fetch('/api/settings/api-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: apiKey.trim()
        }),
      })

      if (response.ok) {
        setApiKeyStatus({ type: 'success', message: 'API key saved successfully!' })
        setApiKey('') // Clear input after saving
      } else {
        const error = await response.json()
        setApiKeyStatus({ type: 'error', message: error.detail || 'Failed to save API key' })
      }
    } catch (error) {
      setApiKeyStatus({ type: 'error', message: 'Error saving API key. Please try again.' })
    } finally {
      setIsSavingKey(false)
    }
  }

  // Load existing API key status & UI preferences on mount
  useEffect(() => {
    fetch('/api/settings/api-key/status')
      .then(res => res.json())
      .then(data => {
        if (data.has_key) {
          setApiKeyStatus({ type: 'info', message: 'API key is configured and active' })
        }
      })
      .catch(() => {})

    // Load UI preferences from localStorage (showcase only)
    try {
      const storedTheme = localStorage.getItem('rt_theme')
      const storedLanguage = localStorage.getItem('rt_language')
      const storedNotifications = localStorage.getItem('rt_notifications')
      const storedPreferences = localStorage.getItem('rt_preferences')

      if (storedTheme) setTheme(storedTheme)
      if (storedLanguage) setLanguage(storedLanguage)
      if (storedNotifications) setNotifications(JSON.parse(storedNotifications))
      if (storedPreferences) setPreferences(JSON.parse(storedPreferences))
    } catch (e) {
      // Ignore localStorage errors – settings are just for demo
    }
  }, [])

  // Persist UI settings (demo only)
  useEffect(() => {
    try {
      localStorage.setItem('rt_theme', theme)
      localStorage.setItem('rt_language', language)
      localStorage.setItem('rt_notifications', JSON.stringify(notifications))
      localStorage.setItem('rt_preferences', JSON.stringify(preferences))
    } catch (e) {
      // Ignore
    }
  }, [theme, language, notifications, preferences])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <div className="bg-indigo-700 text-white py-2 px-4 text-center">
        <p className="text-sm">Your AI-powered travel assistant is ready to help</p>
      </div>

      <div className="flex">
        {/* Left Sidebar */}
        <div className="w-64 bg-gray-800 min-h-screen text-white">
          <div className="p-6">
            <div className="flex items-center mb-8">
              <div className="text-2xl">🤖</div>
              <h1 className="text-xl font-bold ml-2">RoboTour</h1>
            </div>
            <nav className="space-y-2">
              <button
                onClick={() => setActiveSection('dashboard')}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === 'dashboard'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveSection('flights')}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === 'flights'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Flights
              </button>
              <button
                onClick={() => setActiveSection('trains')}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === 'trains'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Trains
              </button>
              <button
                onClick={() => setActiveSection('buses')}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === 'buses'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-grey-700'
                }`}
              >
                Buses
              </button>
              <button
                onClick={() => setActiveSection('hotels')}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === 'hotels'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Hotel Rooms
              </button>
              <button
                onClick={() => setActiveSection('transactions')}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === 'transactions'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Transaction History
              </button>
              <button
                onClick={() => setActiveSection('profile')}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === 'profile'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Profile
              </button>
              <button
                onClick={() => setActiveSection('settings')}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  activeSection === 'settings'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                Settings
              </button>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 mb-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  Welcome back, {user?.username || 'User'}! ✈️
                </h2>
                <p className="text-indigo-100">
                  Your AI-powered travel assistant is ready to help
                </p>
              </div>
              <button
                onClick={onLogout}
                className="px-6 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition"
              >
                Logout
              </button>
            </div>
          </div>

          {/* Content based on active section */}
          {activeSection === 'dashboard' && (
            <div className="space-y-8">
              <QuickActions 
                onPlanNewTrip={handlePlanNewTrip}
                onBookFlights={handleBookFlights}
                onBookBuses={handleBookBuses}
                onBookHotels={handleBookHotels}
              />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <RoutePlanner />
                <RecentActivity onUseActivity={handleUseActivity} />
              </div>
            </div>
          )}

          {activeSection === 'flights' && (
            <div className="space-y-8">
              <QuickActions 
                onPlanNewTrip={handlePlanNewTrip}
                onBookFlights={handleBookFlights}
                onBookBuses={handleBookBuses}
                onBookHotels={handleBookHotels}
              />
              <TransportBooking user={user} type="flight" />
            </div>
          )}

          {activeSection === 'trains' && (
            <div className="space-y-8">
              <QuickActions 
                onPlanNewTrip={handlePlanNewTrip}
                onBookFlights={handleBookFlights}
                onBookBuses={handleBookBuses}
                onBookHotels={handleBookHotels}
              />
              <TransportBooking user={user} type="train" />
            </div>
          )}

          {activeSection === 'buses' && (
            <div className="space-y-8">
              <QuickActions 
                onPlanNewTrip={handlePlanNewTrip}
                onBookFlights={handleBookFlights}
                onBookBuses={handleBookBuses}
                onBookHotels={handleBookHotels}
              />
              <TransportBooking user={user} type="bus" />
            </div>
          )}

          {activeSection === 'hotels' && (
            <div className="space-y-8">
              <QuickActions 
                onPlanNewTrip={handlePlanNewTrip}
                onBookFlights={handleBookFlights}
                onBookBuses={handleBookBuses}
                onBookHotels={handleBookHotels}
              />
              <HotelSearch user={user} />
            </div>
          )}

          {activeSection === 'transactions' && (
            <TransactionHistory user={user} />
          )}

          {activeSection === 'profile' && (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Profile</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <p className="text-gray-900">{user?.username}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <p className="text-gray-900">{user?.email}</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="bg-white rounded-2xl shadow-lg p-8 space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
                  <p className="text-gray-500 text-sm">
                    Personalize how RoboTour looks and behaves. These controls are for demo only.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">Theme</span>
                  <button
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    className={`relative inline-flex items-center h-9 rounded-full px-1 transition-colors ${
                      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full bg-white shadow transform transition-transform ${
                        theme === 'dark' ? 'translate-x-7' : ''
                      }`}
                    >
                      {theme === 'dark' ? '🌙' : '☀️'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Appearance & Language */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Appearance</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Choose between light and dark mode. This is stored locally for showcase purposes.
                  </p>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm text-gray-700">Light mode</span>
                      <input
                        type="radio"
                        className="form-radio text-indigo-600"
                        checked={theme === 'light'}
                        onChange={() => setTheme('light')}
                      />
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm text-gray-700">Dark mode</span>
                      <input
                        type="radio"
                        className="form-radio text-indigo-600"
                        checked={theme === 'dark'}
                        onChange={() => setTheme('dark')}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Language & Region</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Pick your preferred language for the interface.
                  </p>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        App language
                      </label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                      >
                        <option value="en">English (Default)</option>
                        <option value="hi">Hindi</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                      </select>
                    </div>
                    <p className="text-xs text-gray-500">
                      Language selection is for display only in this demo – it does not translate text yet.
                    </p>
                  </div>
                </div>
              </div>

              {/* Notifications */}
              <div className="border-t border-gray-100 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Notifications</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Control how you’d like to be notified about bookings, price drops and trip updates.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.email}
                      onChange={(e) =>
                        setNotifications({ ...notifications, email: e.target.checked })
                      }
                      className="mt-1 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-800">Email alerts</p>
                      <p className="text-xs text-gray-500">
                        Booking confirmations, invoices and important account info.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.sms}
                      onChange={(e) =>
                        setNotifications({ ...notifications, sms: e.target.checked })
                      }
                      className="mt-1 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-800">SMS updates</p>
                      <p className="text-xs text-gray-500">
                        Gate changes, delays and last‑minute reminders.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.push}
                      onChange={(e) =>
                        setNotifications({ ...notifications, push: e.target.checked })
                      }
                      className="mt-1 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-800">In‑app notifications</p>
                      <p className="text-xs text-gray-500">
                        Price alerts, travel tips and personalized offers.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Booking preferences */}
              <div className="border-t border-gray-100 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Booking preferences</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Common options used by travel & booking apps. These are stored locally for demo.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Default currency
                    </label>
                    <select
                      value={preferences.defaultCurrency}
                      onChange={(e) =>
                        setPreferences({ ...preferences, defaultCurrency: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                    >
                      <option value="INR">Indian Rupee (₹)</option>
                      <option value="USD">US Dollar ($)</option>
                      <option value="EUR">Euro (€)</option>
                      <option value="GBP">British Pound (£)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preferred payment method
                    </label>
                    <select
                      value={preferences.defaultPaymentMethod}
                      onChange={(e) =>
                        setPreferences({ ...preferences, defaultPaymentMethod: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                    >
                      <option value="upi">UPI</option>
                      <option value="card">Credit / Debit Card</option>
                      <option value="wallet">Wallet</option>
                      <option value="netbanking">Netbanking</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Seat preference
                    </label>
                    <select
                      value={preferences.seatPreference}
                      onChange={(e) =>
                        setPreferences({ ...preferences, seatPreference: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                    >
                      <option value="any">No preference</option>
                      <option value="window">Window</option>
                      <option value="aisle">Aisle</option>
                      <option value="extra">Extra legroom</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Gemini API Key Section (unchanged behavior, moved to bottom) */}
              <div className="border-t border-gray-100 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Gemini API configuration</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Connect your own Gemini API key to power AI‑based trip planning.
                </p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gemini API key
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Enter your Gemini API key"
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      />
                      <button
                        onClick={handleSaveApiKey}
                        disabled={isSavingKey || !apiKey.trim()}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                      >
                        {isSavingKey ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Get your API key from{' '}
                      <a
                        href="https://makersuite.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline"
                      >
                        Google AI Studio
                      </a>
                    </p>
                  </div>

                  {apiKeyStatus && (
                    <div
                      className={`p-3 rounded-lg ${
                        apiKeyStatus.type === 'success'
                          ? 'bg-green-50 border border-green-200 text-green-700'
                          : apiKeyStatus.type === 'error'
                          ? 'bg-red-50 border border-red-200 text-red-700'
                          : 'bg-blue-50 border border-blue-200 text-blue-700'
                      }`}
                    >
                      {apiKeyStatus.message}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Chat Button */}
      <TravelChatbot />
    </div>
  )
}

export default Dashboard

