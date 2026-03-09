import { useState } from 'react'
import PaymentModal from './PaymentModal'

function HotelSearch({ user }) {
  const [city, setCity] = useState('')
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [booking, setBooking] = useState(null)
  const [isBooking, setIsBooking] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [bookingForm, setBookingForm] = useState({
    check_in: '',
    check_out: '',
    guests: 1
  })

  const handleSearch = async () => {
    if (!city) {
      setMessage({ type: 'error', text: 'Please enter a city' })
      return
    }

    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      const response = await fetch(
        `/api/data/hotels?city=${encodeURIComponent(city)}`
      )
      const result = await response.json()
      setHotels(result.hotels || [])
      
      if (result.hotels.length === 0) {
        setMessage({ type: 'info', text: 'No hotels found for this city' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error fetching hotels' })
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateTotalPrice = (hotel, checkIn, checkOut) => {
    if (!checkIn || !checkOut) return parseFloat(hotel.price_per_night)
    const checkInDate = new Date(checkIn)
    const checkOutDate = new Date(checkOut)
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24))
    return parseFloat(hotel.price_per_night) * Math.max(1, nights)
  }

  const handleBookClick = (hotel) => {
    if (!user) {
      setMessage({ type: 'error', text: 'Please login to book' })
      return
    }
    setSelectedHotel(hotel)
    setShowBookingForm(true)
    setBookingForm({
      check_in: '',
      check_out: '',
      guests: 1
    })
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault()
    
    if (!selectedHotel) return

    setIsBooking(true)
    setMessage({ type: '', text: '' })

    try {
      const nights = bookingForm.check_in && bookingForm.check_out
        ? Math.ceil((new Date(bookingForm.check_out) - new Date(bookingForm.check_in)) / (1000 * 60 * 60 * 24))
        : 1
      
      const totalPrice = parseFloat(selectedHotel.price_per_night) * nights * bookingForm.guests

      const bookingData = {
        user_id: user.id,
        booking_type: 'hotel',
        item_id: selectedHotel.id,
        item_name: selectedHotel.name,
        to_city: selectedHotel.city,
        check_in: bookingForm.check_in,
        check_out: bookingForm.check_out,
        guests: bookingForm.guests,
        total_price: totalPrice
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
        setShowBookingForm(false)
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
    setSelectedHotel(null)
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Hotel Search</h2>
      
      <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="text-2xl mr-2">🏨</span>
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Delhi, Mumbai, Bangalore"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Search Hotels'}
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

      {hotels.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Available Hotels</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel) => (
              <div
                key={hotel.id}
                className="border rounded-lg p-5 hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-white to-blue-50"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-800">{hotel.name}</h3>
                  <span className="bg-indigo-100 text-indigo-600 px-2 py-1 rounded text-xs font-medium">
                    ⭐ {hotel.rating}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-2">📍 {hotel.city}</p>
                
                <div className="mb-3">
                  <p className="text-2xl font-bold text-indigo-600">
                    ₹{parseInt(hotel.price_per_night).toLocaleString()}
                    <span className="text-sm font-normal text-gray-500">/night</span>
                  </p>
                </div>

                {hotel.amenities && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-1">Amenities:</p>
                    <div className="flex flex-wrap gap-1">
                      {hotel.amenities.split(',').map((amenity, index) => (
                        <span
                          key={index}
                          className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                        >
                          {amenity.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {hotel.address && (
                  <p className="text-xs text-gray-500 mt-2 mb-3">📍 {hotel.address}</p>
                )}

                <button
                  onClick={() => handleBookClick(hotel)}
                  className="w-full mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Booking Form Modal */}
      {showBookingForm && selectedHotel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Book {selectedHotel.name}</h2>
                <button
                  onClick={() => {
                    setShowBookingForm(false)
                    setSelectedHotel(null)
                  }}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    value={bookingForm.check_in}
                    onChange={(e) => setBookingForm({ ...bookingForm, check_in: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    value={bookingForm.check_out}
                    onChange={(e) => setBookingForm({ ...bookingForm, check_out: e.target.value })}
                    min={bookingForm.check_in || new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Number of Guests
                  </label>
                  <input
                    type="number"
                    value={bookingForm.guests}
                    onChange={(e) => setBookingForm({ ...bookingForm, guests: parseInt(e.target.value) || 1 })}
                    min="1"
                    max="10"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>

                {bookingForm.check_in && bookingForm.check_out && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">
                      Total: ₹{calculateTotalPrice(selectedHotel, bookingForm.check_in, bookingForm.check_out).toLocaleString()} 
                      ({Math.ceil((new Date(bookingForm.check_out) - new Date(bookingForm.check_in)) / (1000 * 60 * 60 * 24))} nights × {bookingForm.guests} guests)
                    </p>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowBookingForm(false)
                      setSelectedHotel(null)
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    disabled={isBooking}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isBooking}
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isBooking ? 'Processing...' : 'Continue to Payment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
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

export default HotelSearch

