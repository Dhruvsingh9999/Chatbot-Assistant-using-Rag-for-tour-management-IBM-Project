import { useState } from 'react'

function TrainBooking() {
  const [fromStation, setFromStation] = useState('')
  const [toStation, setToStation] = useState('')
  const [date, setDate] = useState('')

  const handleSearch = () => {
    if (!fromStation || !toStation || !date) {
      alert('Please fill in all fields')
      return
    }
    alert(`Searching trains from ${fromStation} to ${toStation} on ${date}`)
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Train Booking</h2>
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="text-xl mr-2">🚂</span>
              From Station
            </label>
            <input
              type="text"
              value={fromStation}
              onChange={(e) => setFromStation(e.target.value)}
              placeholder="e.g., Mumbai Central"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="text-xl mr-2">🚂</span>
              To Station
            </label>
            <input
              type="text"
              value={toStation}
              onChange={(e) => setToStation(e.target.value)}
              placeholder="e.g., Delhi"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="text-xl mr-2">📅</span>
              Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSearch}
          className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center"
        >
          <span className="text-xl mr-2">🚂</span>
          Search & Book on IRCTC
        </button>
      </div>
    </div>
  )
}

export default TrainBooking

