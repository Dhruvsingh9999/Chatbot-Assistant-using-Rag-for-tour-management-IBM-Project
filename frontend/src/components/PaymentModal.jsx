import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addRecentActivity } from '../utils/recentActivity'

function PaymentModal({ isOpen, onClose, booking, onPaymentSuccess }) {
  const navigate = useNavigate()
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [formData, setFormData] = useState({
    card_number: '',
    card_holder: '',
    expiry: '',
    cvv: '',
    upi_id: ''
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')
  const [showPinModal, setShowPinModal] = useState(false)
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [paymentResult, setPaymentResult] = useState(null)

  const handleCloseSuccess = () => {
    setShowSuccessModal(false)
    setPaymentResult(null)
    onClose()
    // Navigate to dashboard
    navigate('/dashboard')
  }

  if (!isOpen || !booking) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    // Validate form data first
    if (paymentMethod === 'card') {
      if (!formData.card_number || !formData.card_holder || !formData.expiry || !formData.cvv) {
        setError('Please fill all card details')
        return
      }
    } else if (paymentMethod === 'upi') {
      if (!formData.upi_id) {
        setError('Please enter UPI ID')
        return
      }
    }
    
    // Show PIN modal instead of processing payment directly
    setShowPinModal(true)
  }

  const handlePinSubmit = (e) => {
    e.preventDefault()
    setPinError('')
    
    // Check if PIN is correct (dummy PIN: 812081)
    if (pin === '812081') {
      // Process dummy payment
      processDummyPayment()
    } else {
      setPinError('Invalid PIN. Please try again.')
    }
  }

  const processDummyPayment = () => {
    setIsProcessing(true)
    
    // Generate dummy transaction details
    const transactionId = 'TXN' + Date.now()
    const timestamp = new Date().toISOString()
    
    // Simulate payment processing delay
    setTimeout(() => {
      const result = {
        success: true,
        transaction_id: transactionId,
        amount: booking.total_price,
        payment_method: paymentMethod,
        booking_id: booking.id,
        timestamp: timestamp,
        status: 'completed',
        booking: booking
      }
      
      setPaymentResult(result)
      setIsProcessing(false)
      
      // Close PIN modal and show success modal
      setShowPinModal(false)
      setShowSuccessModal(true)
      
      // Add to recent activity
      const activityType = booking.booking_type.toLowerCase() // 'flight', 'train', 'bus', 'hotel'
      if (activityType === 'flight' || activityType === 'train' || activityType === 'bus') {
        // For transport bookings
        addRecentActivity({
          type: activityType,
          from: booking.from_city || '',
          to: booking.to_city || '',
          item_name: booking.item_name,
          transaction_id: transactionId,
          amount: booking.total_price
        })
      } else if (activityType === 'hotel') {
        // For hotel bookings
        addRecentActivity({
          type: 'hotel',
          from: booking.to_city || '', // Hotel city
          to: booking.to_city || '',
          item_name: booking.item_name,
          transaction_id: transactionId,
          amount: booking.total_price,
          check_in: booking.check_in,
          check_out: booking.check_out
        })
      }
      
      // Call onPaymentSuccess callback if provided
      if (onPaymentSuccess) {
        onPaymentSuccess(result)
      }
    }, 1000)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = matches && matches[0] || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return v
    }
  }

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value)
    setFormData(prev => ({ ...prev, card_number: formatted }))
  }

  // Success Modal
  if (showSuccessModal && paymentResult) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
          <div className="p-6">
            {/* Close Button */}
            <div className="flex justify-end mb-4">
              <button
                onClick={handleCloseSuccess}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            
            {/* Success Icon */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
              <p className="text-gray-600">Your payment has been processed successfully</p>
            </div>

            {/* Transaction Details */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction ID:</span>
                  <span className="font-semibold text-gray-800">{paymentResult.transaction_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount Paid:</span>
                  <span className="font-bold text-indigo-600 text-lg">₹{paymentResult.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Method:</span>
                  <span className="font-semibold text-gray-800 capitalize">{paymentResult.payment_method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                    Completed
                  </span>
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            {paymentResult.booking && (
              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-800 mb-2">Booking Details</h3>
                <div className="space-y-1 text-sm">
                  <p><span className="text-gray-600">Item:</span> <span className="font-medium">{paymentResult.booking.item_name}</span></p>
                  <p><span className="text-gray-600">Type:</span> <span className="font-medium capitalize">{paymentResult.booking.booking_type}</span></p>
                  {paymentResult.booking.from_city && paymentResult.booking.to_city && (
                    <p><span className="text-gray-600">Route:</span> <span className="font-medium">{paymentResult.booking.from_city} → {paymentResult.booking.to_city}</span></p>
                  )}
                  {paymentResult.booking.check_in && (
                    <p><span className="text-gray-600">Check-in:</span> <span className="font-medium">{paymentResult.booking.check_in}</span></p>
                  )}
                </div>
              </div>
            )}

            {/* Note */}
            <div className="mb-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-xs text-yellow-800 text-center">
                ⚠️ This is a dummy transaction. No actual payment was processed.
              </p>
            </div>

            {/* Close Button */}
            <button
              onClick={handleCloseSuccess}
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
            >
              Close & Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  // PIN Modal
  if (showPinModal) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Enter PIN</h2>
              <button
                onClick={() => {
                  setShowPinModal(false)
                  setPin('')
                  setPinError('')
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600 mb-4">Please enter your PIN to complete the payment</p>
              <form onSubmit={handlePinSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    PIN Number
                  </label>
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value)
                      setPinError('')
                    }}
                    placeholder="Enter PIN"
                    maxLength="6"
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-center text-2xl tracking-widest"
                    required
                    autoFocus
                  />
                  {pinError && (
                    <p className="mt-2 text-sm text-red-600">{pinError}</p>
                  )}
                </div>
                
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPinModal(false)
                      setPin('')
                      setPinError('')
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    disabled={isProcessing}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing || pin.length !== 6}
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? 'Processing...' : 'Verify & Pay'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Complete Payment</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Booking Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-2">Booking Summary</h3>
            <div className="space-y-1 text-sm">
              <p><span className="text-gray-600">Item:</span> <span className="font-medium">{booking.item_name}</span></p>
              <p><span className="text-gray-600">Type:</span> <span className="font-medium capitalize">{booking.booking_type}</span></p>
              {booking.from_city && booking.to_city && (
                <p><span className="text-gray-600">Route:</span> <span className="font-medium">{booking.from_city} → {booking.to_city}</span></p>
              )}
              {booking.check_in && (
                <p><span className="text-gray-600">Check-in:</span> <span className="font-medium">{booking.check_in}</span></p>
              )}
              {booking.check_out && (
                <p><span className="text-gray-600">Check-out:</span> <span className="font-medium">{booking.check_out}</span></p>
              )}
              <p className="text-lg font-bold text-indigo-600 mt-2">
                Total: ₹{booking.total_price.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['card', 'upi', 'netbanking', 'wallet'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`px-4 py-2 rounded-lg border-2 transition ${
                    paymentMethod === method
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {method.charAt(0).toUpperCase() + method.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Form */}
          <form onSubmit={handleSubmit}>
            {paymentMethod === 'card' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    name="card_number"
                    value={formData.card_number}
                    onChange={handleCardNumberChange}
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Card Holder Name
                  </label>
                  <input
                    type="text"
                    name="card_holder"
                    value={formData.card_holder}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      name="expiry"
                      value={formData.expiry}
                      onChange={handleInputChange}
                      placeholder="12/25"
                      maxLength="5"
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CVV
                    </label>
                    <input
                      type="text"
                      name="cvv"
                      value={formData.cvv}
                      onChange={handleInputChange}
                      placeholder="123"
                      maxLength="4"
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  UPI ID
                </label>
                <input
                  type="text"
                  name="upi_id"
                  value={formData.upi_id}
                  onChange={handleInputChange}
                  placeholder="yourname@paytm"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  You will be redirected to your bank's secure payment page.
                </p>
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  Payment will be processed through your wallet.
                </p>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Note */}
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-xs text-yellow-800">
                ⚠️ This is a demo payment system. No actual charges will be made.
              </p>
            </div>

            {/* Submit Button */}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {`Pay ₹${booking.total_price.toLocaleString()}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PaymentModal

