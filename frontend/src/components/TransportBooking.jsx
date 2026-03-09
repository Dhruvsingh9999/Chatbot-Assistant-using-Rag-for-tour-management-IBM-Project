import { useState, useEffect } from 'react'
import PaymentModal from './PaymentModal'

function TransportBooking({ user, type = 'all' }) {
  const [fromCity, setFromCity] = useState('')
  const [toCity, setToCity] = useState('')
  const [transport, setTransport] = useState([])
  const [loading, setLoading] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [booking, setBooking] = useState(null)
  const [isBooking, setIsBooking] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const getTypeColor = (transportType) => {
    switch (transportType.toLowerCase()) {
      case 'flight':
        return 'bg-blue-100 text-blue-700'
      case 'train':
        return 'bg-green-100 text-green-700'
      case 'bus':
        return 'bg-orange-100 text-orange-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const handleSearch = async () => {
    if (!fromCity || !toCity) {
      setMessage({ type: 'error', text: 'Please enter both from and to cities' })
      return
    }

    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      const response = await fetch(
        `/api/data/transport?from_city=${encodeURIComponent(fromCity)}&to_city=${encodeURIComponent(toCity)}`
      )
      const result = await response.json()
      
      let filteredTransport = result.transport || []
      
      // Filter by type if specified
      if (type !== 'all') {
        filteredTransport = filteredTransport.filter(t => t.type.toLowerCase() === type.toLowerCase())
      }
      
      setTransport(filteredTransport)
      
      if (filteredTransport.length === 0) {
        setMessage({ type: 'info', text: 'No transport options found for this route' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error fetching transport options' })
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBook = async (option) => {
    if (!user) {
      setMessage({ type: 'error', text: 'Please login to book' })
      return
    }

    setIsBooking(true)
    setMessage({ type: '', text: '' })

    try {
      const bookingData = {
        user_id: user.id,
        booking_type: option.type.toLowerCase(),
        item_id: option.id,
        item_name: `${option.type} - ${option.provider || 'Transport'}`,
        from_city: option.from_city,
        to_city: option.to_city,
        guests: 1,
        total_price: parseFloat(option.price)
      }

      const response = await fetch('/api/booking/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      })

      const result = await response.json()

      if (response.ok) {
        setBooking(result.booking)
        setShowPaymentModal(true)
        setMessage({ type: 'success', text: 'Booking created! Please complete payment.' })
      } else {
        setMessage({ type: 'error', text: result.detail || 'Failed to create booking' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' })
      console.error('Booking error:', error)
    } finally {
      setIsBooking(false)
    }
  }

  const handlePaymentSuccess = (paymentResult) => {
    setMessage({ type: 'success', text: `Payment successful! Transaction ID: ${paymentResult.transaction_id}` })
    setShowPaymentModal(false)
    setBooking(null)
  }

  const getTitle = () => {
    switch (type.toLowerCase()) {
      case 'flight':
        return 'Flight Booking'
      case 'train':
        return 'Train Booking'
      case 'bus':
        return 'Bus Booking'
      default:
        return 'Transport Booking'
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">{getTitle()}</h2>
      
      <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="text-xl mr-2">📍</span>
              From City
            </label>
            <input
              type="text"
              value={fromCity}
              onChange={(e) => setFromCity(e.target.value)}
              placeholder="e.g., Delhi"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="text-xl mr-2">📍</span>
              To City
            </label>
            <input
              type="text"
              value={toCity}
              onChange={(e) => setToCity(e.target.value)}
              placeholder="e.g., Mumbai"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSearch}
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>

        {message.text && (
          <div className={`p-3 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-700 border border-green-200' 
              : message.type === 'error'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}>
            {message.text}
          </div>
        )}
      </div>

      {transport.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Available Options</h3>
          <div className="space-y-4">
            {transport.map((option) => (
              <div
                key={option.id}
                className="border rounded-lg p-5 hover:shadow-md transition-all duration-300"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTypeColor(option.type)}`}>
                        {option.type}
                      </span>
                      {option.provider && (
                        <span className="text-sm font-medium text-gray-700">{option.provider}</span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-700 mb-2">
                      <span className="font-semibold">{option.from_city}</span>
                      <span className="text-indigo-600">→</span>
                      <span className="font-semibold">{option.to_city}</span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      {option.duration_hours && (
                        <span>⏱️ {option.duration_hours} hours</span>
                      )}
                      {option.departure_time && (
                        <span>🕐 Departs: {option.departure_time}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-indigo-600">
                        ₹{parseInt(option.price).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">per person</p>
                    </div>
                    <button
                      onClick={() => handleBook(option)}
                      disabled={isBooking}
                      className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                      {isBooking ? 'Booking...' : 'Book Now'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showPaymentModal && booking && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false)
            setBooking(null)
          }}
          booking={booking}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  )
}

export default TransportBooking

