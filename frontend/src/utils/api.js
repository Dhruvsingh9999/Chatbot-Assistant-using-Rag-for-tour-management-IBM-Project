// API utility for making requests
// Uses relative URLs to work with Vite proxy
const API_BASE = '/api'

export const api = {
  // Auth endpoints
  login: (data) => fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }),

  signup: (data) => fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }),

  // Trip endpoints
  createTrip: (data) => fetch(`${API_BASE}/trip/plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }),

  // Data endpoints
  getHotels: (params) => {
    const queryParams = new URLSearchParams()
    if (params?.city) queryParams.append('city', params.city)
    if (params?.max_price) queryParams.append('max_price', params.max_price)
    return fetch(`${API_BASE}/data/hotels?${queryParams}`)
  },

  getTransport: (params) => {
    const queryParams = new URLSearchParams()
    if (params?.from_city) queryParams.append('from_city', params.from_city)
    if (params?.to_city) queryParams.append('to_city', params.to_city)
    if (params?.max_price) queryParams.append('max_price', params.max_price)
    return fetch(`${API_BASE}/data/transport?${queryParams}`)
  },

  getPlaces: (params) => {
    const queryParams = new URLSearchParams()
    if (params?.city) queryParams.append('city', params.city)
    return fetch(`${API_BASE}/data/places?${queryParams}`)
  },

  getFood: (params) => {
    const queryParams = new URLSearchParams()
    if (params?.city) queryParams.append('city', params.city)
    if (params?.max_price) queryParams.append('max_price', params.max_price)
    return fetch(`${API_BASE}/data/food?${queryParams}`)
  },

  // Booking endpoints
  createBooking: (data) => fetch(`${API_BASE}/booking/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }),

  getBookings: (userId) => fetch(`${API_BASE}/booking/user/${userId}`),

  getBooking: (bookingId) => fetch(`${API_BASE}/booking/${bookingId}`),

  processPayment: (data) => fetch(`${API_BASE}/booking/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }),
}

// Helper function to handle API responses
export const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Network error' }))
    throw new Error(error.detail || `HTTP error! status: ${response.status}`)
  }
  return response.json()
}

