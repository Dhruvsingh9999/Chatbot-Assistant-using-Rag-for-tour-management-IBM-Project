import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import LoginForm from './components/LoginForm'
import Dashboard from './components/Dashboard'
import TripForm from './components/TripForm'
import ItineraryDisplay from './components/ItineraryDisplay'
import PaymentSuccess from './components/PaymentSuccess'

function App() {
  const [user, setUser] = useState(null)
  const [itinerary, setItinerary] = useState(null)

  useEffect(() => {
    // Check if user is stored in localStorage
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    setItinerary(null)
    localStorage.removeItem('user')
  }

  const handleItineraryGenerated = (itineraryData) => {
    setItinerary(itineraryData)
  }

  const handleNewTrip = () => {
    setItinerary(null)
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginForm onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            user ? (
              <Dashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/trip"
          element={
            user ? (
              itinerary ? (
                <ItineraryDisplay itinerary={itinerary} user={user} onNewTrip={handleNewTrip} />
              ) : (
                <TripForm user={user} onItineraryGenerated={handleItineraryGenerated} />
              )
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/payment-success"
          element={<PaymentSuccess />}
        />
      </Routes>
    </Router>
  )
}

export default App

