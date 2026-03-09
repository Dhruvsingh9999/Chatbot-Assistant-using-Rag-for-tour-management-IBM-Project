import { useState, useEffect } from 'react'
import { api, handleResponse } from '../utils/api'

function TransactionHistory({ user }) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTransactions = async () => {
    if (!user?.id) {
      setError('User not found')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const response = await api.getBookings(user.id)
      const data = await handleResponse(response)
      
      // Check if data has bookings array
      if (!data || !Array.isArray(data.bookings)) {
        setTransactions([])
        setLoading(false)
        return
      }
      
      // Filter only paid bookings (transactions)
      const paidBookings = data.bookings.filter(
        booking => booking && booking.payment_status === 'paid'
      )
      
      // Sort by date (newest first)
      paidBookings.sort((a, b) => {
        const dateA = new Date(a.created_at || 0)
        const dateB = new Date(b.created_at || 0)
        return dateB - dateA
      })
      
      setTransactions(paidBookings)
    } catch (err) {
      console.error('Error fetching transactions:', err)
      const errorMessage = err.message || err.toString() || 'Failed to load transaction history. Please try again.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const getBookingTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'flight':
        return '✈️'
      case 'train':
        return '🚂'
      case 'bus':
        return '🚌'
      case 'hotel':
        return '🏨'
      default:
        return '📋'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return dateString
    }
  }

  const formatPaymentInfo = (transaction) => {
    const method = transaction.payment_method || ''
    const details = transaction.payment_details || ''

    if (!method && !details) return 'N/A'

    const formattedMethod =
      method.charAt(0).toUpperCase() + method.slice(1)

    if (details) {
      return `${formattedMethod} (${details})`
    }

    return formattedMethod
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading transaction history...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center py-8">
          <div className="text-red-500 mb-4">⚠️</div>
          <p className="text-red-600">{error}</p>
          <button
            onClick={fetchTransactions}
            className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Transaction History</h2>
            <p className="text-gray-600 mt-1">
              View all your completed payments and bookings
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-indigo-600">
              {transactions.length}
            </div>
            <div className="text-sm text-gray-600">Transactions</div>
          </div>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No transactions yet
            </h3>
            <p className="text-gray-500">
              Your completed payment transactions will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="text-4xl">
                      {getBookingTypeIcon(transaction.booking_type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-800">
                          {transaction.item_name || 'N/A'}
                        </h3>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                          Paid
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Type:</span>{' '}
                          <span className="capitalize">{transaction.booking_type || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="font-medium">Booking ID:</span>{' '}
                          <span className="font-mono">#{transaction.id || 'N/A'}</span>
                        </div>
                        {transaction.from_city && transaction.to_city && (
                          <div>
                            <span className="font-medium">Route:</span>{' '}
                            <span>
                              {transaction.from_city} → {transaction.to_city}
                            </span>
                          </div>
                        )}
                        {transaction.to_city && !transaction.from_city && (
                          <div>
                            <span className="font-medium">Location:</span>{' '}
                            <span>{transaction.to_city}</span>
                          </div>
                        )}
                        {transaction.check_in && (
                          <div>
                            <span className="font-medium">Check-in:</span>{' '}
                            <span>{transaction.check_in}</span>
                          </div>
                        )}
                        {transaction.check_out && (
                          <div>
                            <span className="font-medium">Check-out:</span>{' '}
                            <span>{transaction.check_out}</span>
                          </div>
                        )}
                        {transaction.guests && transaction.guests > 0 && (
                          <div>
                            <span className="font-medium">Guests:</span>{' '}
                            <span>{transaction.guests}</span>
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Payment:</span>{' '}
                          <span>{formatPaymentInfo(transaction)}</span>
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-500">
                        <span className="font-medium">Transaction Date:</span>{' '}
                        {formatDate(transaction.created_at)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-indigo-600 mb-1">
                      ₹{transaction.total_price ? transaction.total_price.toLocaleString() : '0'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {transaction.status === 'confirmed' ? 'Confirmed' : (transaction.status || 'N/A')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default TransactionHistory

