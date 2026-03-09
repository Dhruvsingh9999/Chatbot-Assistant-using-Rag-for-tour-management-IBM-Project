import { useState } from 'react'

function FlightStatus() {
  const [flightNumber, setFlightNumber] = useState('')
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleCheckStatus = async () => {
    if (!flightNumber.trim()) {
      alert('Please enter a flight number')
      return
    }

    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      setStatus({
        flightNumber: flightNumber.toUpperCase(),
        airline: 'Air India',
        origin: 'Delhi (DEL)',
        destination: 'Mumbai (BOM)',
        scheduledDeparture: '10:30 AM',
        scheduledArrival: '12:45 PM',
        status: 'On Time',
        gate: 'A12'
      })
      setLoading(false)
    }, 1000)
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Flight Status</h2>
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <span className="text-2xl mr-2">✈️</span>
            Flight Number
          </label>
          <div className="flex gap-4">
            <input
              type="text"
              value={flightNumber}
              onChange={(e) => setFlightNumber(e.target.value)}
              placeholder="e.g., AI101, 6E1234"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
            <button
              onClick={handleCheckStatus}
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Check Flight Status'}
            </button>
          </div>
        </div>

        {status && (
          <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-indigo-200">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Flight Number</p>
                <p className="text-xl font-bold text-gray-800">{status.flightNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Airline</p>
                <p className="text-xl font-bold text-gray-800">{status.airline}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Route</p>
                <p className="text-lg font-semibold text-gray-800">
                  {status.origin} → {status.destination}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="text-lg font-semibold text-green-600">{status.status}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Departure</p>
                <p className="text-lg font-semibold text-gray-800">{status.scheduledDeparture}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Arrival</p>
                <p className="text-lg font-semibold text-gray-800">{status.scheduledArrival}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Gate</p>
                <p className="text-lg font-semibold text-gray-800">{status.gate}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default FlightStatus

