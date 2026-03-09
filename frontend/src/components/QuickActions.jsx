function QuickActions({ onPlanNewTrip, onBookFlights, onBookBuses, onBookHotels }) {
  const actions = [
    {
      title: 'Plan New Trip',
      subtitle: 'AI Travel Planner',
      icon: '🎯',
      gradient: 'from-purple-500 to-indigo-600',
      onClick: onPlanNewTrip
    },
    {
      title: 'Book Flights',
      subtitle: 'MakeMyTrip',
      icon: '✈️',
      gradient: 'from-green-500 to-teal-600',
      onClick: onBookFlights || (() => alert('Flight booking coming soon!'))
    },
    {
      title: 'Book Buses',
      subtitle: 'RedBus',
      icon: '🚌',
      gradient: 'from-orange-500 to-red-600',
      onClick: onBookBuses || (() => alert('Bus booking coming soon!'))
    },
    {
      title: 'Book Hotels',
      subtitle: 'MakeMyTrip',
      icon: '🏨',
      gradient: 'from-pink-500 to-purple-600',
      onClick: onBookHotels || (() => alert('Hotel booking coming soon!'))
    }
  ]

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className={`bg-gradient-to-br ${action.gradient} rounded-2xl p-6 text-white hover:shadow-xl transition-all transform hover:scale-105`}
          >
            <div className="text-4xl mb-3">{action.icon}</div>
            <h3 className="text-xl font-bold mb-1">{action.title}</h3>
            <p className="text-sm opacity-90">{action.subtitle}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

export default QuickActions

