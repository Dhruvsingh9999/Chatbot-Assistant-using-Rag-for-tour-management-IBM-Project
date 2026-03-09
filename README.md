# RoboTour - AI Travel Companion

RoboTour is a full-stack web application that helps users automatically generate complete travel itineraries based on their input (destination, budget, number of people, and days). The system uses Gemini AI to create natural language itineraries combined with structured travel data stored in local CSV files.

## Features

- 🤖 **AI-Powered Itinerary Generation**: Uses Google Gemini AI to create detailed, personalized travel plans
- 📊 **CSV-Based Data Storage**: All data (hotels, transport, places, food) stored in local CSV files
- 🔐 **User Authentication**: Secure signup and login system
- 📱 **Mobile-Friendly UI**: Beautiful, responsive design with Tailwind CSS
- 🏨 **Comprehensive Travel Data**: Hotels, transport options, places to visit, and food recommendations
- 💰 **Budget-Aware Planning**: Filters options based on your budget constraints

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **Pandas**: Data manipulation and CSV handling
- **Google Generative AI**: Gemini AI integration for itinerary generation
- **Python-JOSE**: Authentication and security

### Frontend
- **React**: UI library
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API calls
- **React Router**: Client-side routing

## Project Structure

```
RoboTour_new/
├── backend/
│   ├── data/              # CSV data files
│   │   ├── hotels.csv
│   │   ├── transport.csv
│   │   ├── places.csv
│   │   ├── food.csv
│   │   ├── users.csv
│   │   └── plans.csv
│   ├── routes/            # API routes
│   │   ├── auth.py
│   │   ├── trip.py
│   │   └── data.py
│   ├── services/          # Business logic
│   │   ├── auth_service.py
│   │   ├── data_service.py
│   │   ├── gemini_service.py
│   │   └── plan_service.py
│   ├── main.py            # FastAPI application
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── LoginForm.jsx
│   │   │   ├── TripForm.jsx
│   │   │   ├── ItineraryDisplay.jsx
│   │   │   ├── HotelsList.jsx
│   │   │   └── TransportList.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### Prerequisites
- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up Gemini API key:
   - Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a `.env` file in the `backend` directory:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```
   - Note: The app will work without the API key but will use template-based itineraries

5. Run the backend server:
```bash
python main.py
# Or
uvicorn main:app --reload
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

1. **Sign Up/Login**: Create an account or login with existing credentials
2. **Plan Your Trip**: Fill in the trip form with:
   - Destination (e.g., Delhi, Mumbai, Goa)
   - Total budget (in ₹)
   - Number of people
   - Number of days
3. **View Itinerary**: The AI will generate a detailed itinerary including:
   - Day-wise schedule with activities
   - Hotel recommendations
   - Transport options
   - Places to visit
   - Food recommendations
   - Safety tips
   - Packing list
   - Budget breakdown

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Authenticate user

### Trip Planning
- `POST /api/trip/plan` - Generate travel itinerary

### Data Retrieval
- `GET /api/data/hotels?city={city}&max_price={price}` - Get hotels
- `GET /api/data/transport?from_city={city}&to_city={city}` - Get transport options
- `GET /api/data/places?city={city}` - Get places to visit
- `GET /api/data/food?city={city}&max_price={price}` - Get food options

## Data Files

All travel data is stored in CSV files in the `backend/data/` directory:
- **hotels.csv**: Hotel information with prices, ratings, amenities
- **transport.csv**: Flight, train, and bus options
- **places.csv**: Tourist attractions and places to visit
- **food.csv**: Restaurant and food recommendations
- **users.csv**: User accounts (auto-generated)
- **plans.csv**: Saved travel plans (auto-generated)

## Notes

- The application works completely offline with CSV data
- Gemini API key is optional - the app will use template-based itineraries if not provided
- All user data and plans are stored in CSV files (no database required)
- The app is designed to be mobile-friendly and responsive

## License

This project is open source and available for educational purposes.

