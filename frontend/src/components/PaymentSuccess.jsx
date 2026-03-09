import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function PaymentSuccess() {
  const navigate = useNavigate()
  const [paymentData, setPaymentData] = useState(null)

  useEffect(() => {
    // Get payment result from localStorage
    const storedPayment = localStorage.getItem('paymentResult')
    if (storedPayment) {
      setPaymentData(JSON.parse(storedPayment))
      // Clear the stored payment data after reading
      localStorage.removeItem('paymentResult')
    } else {
      // If no payment data, redirect to dashboard
      navigate('/dashboard')
    }
  }, [navigate])

  if (!paymentData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  const { transaction_id, amount, payment_method, timestamp, booking } = paymentData

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Icon */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Payment Successful!</h1>
          <p className="text-gray-600">Your payment has been processed successfully</p>
        </div>

        {/* Transaction Details Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Transaction Details</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-gray-600 font-medium">Transaction ID</span>
              <span className="text-gray-800 font-semibold">{transaction_id}</span>
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-gray-600 font-medium">Amount Paid</span>
              <span className="text-indigo-600 font-bold text-xl">₹{amount.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-gray-600 font-medium">Payment Method</span>
              <span className="text-gray-800 font-semibold capitalize">{payment_method}</span>
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-gray-600 font-medium">Transaction Date</span>
              <span className="text-gray-800 font-semibold">{new Date(timestamp).toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-gray-600 font-medium">Status</span>
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                Completed
              </span>
            </div>
          </div>
        </div>

        {/* Booking Details Card */}
        {booking && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Booking Details</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Booking ID</span>
                <span className="text-gray-800 font-semibold">{booking.id || 'N/A'}</span>
              </div>
              
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Item</span>
                <span className="text-gray-800 font-semibold">{booking.item_name || 'N/A'}</span>
              </div>
              
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Type</span>
                <span className="text-gray-800 font-semibold capitalize">{booking.booking_type || 'N/A'}</span>
              </div>
              
              {booking.from_city && booking.to_city && (
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-gray-600 font-medium">Route</span>
                  <span className="text-gray-800 font-semibold">{booking.from_city} → {booking.to_city}</span>
                </div>
              )}
              
              {booking.check_in && (
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-gray-600 font-medium">Check-in</span>
                  <span className="text-gray-800 font-semibold">{booking.check_in}</span>
                </div>
              )}
              
              {booking.check_out && (
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-gray-600 font-medium">Check-out</span>
                  <span className="text-gray-800 font-semibold">{booking.check_out}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => window.print()}
            className="flex-1 px-6 py-3 border-2 border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition font-semibold"
          >
            Print Receipt
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Note */}
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800 text-center">
            ⚠️ This is a dummy transaction. No actual payment was processed.
          </p>
        </div>
      </div>
    </div>
  )
}

export default PaymentSuccess

