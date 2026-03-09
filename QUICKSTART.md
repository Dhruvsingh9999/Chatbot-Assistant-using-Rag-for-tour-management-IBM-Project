# Quick Start Guide

## Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

## Step 1: Backend Setup

1. Open terminal in the project root
2. Navigate to backend:
   ```bash
   cd backend
   ```

3. Create virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   ```
   
   Activate it:
   - Windows: `venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`

4. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Set up Gemini API (optional):
   - Get API key from https://makersuite.google.com/app/apikey
   - Create `.env` file in `backend/` folder:
     ```
     GEMINI_API_KEY=your_api_key_here
     ```
   - Note: App works without API key but uses template-based itineraries

6. Start backend server:
   ```bash
   python main.py
   ```
   
   Backend runs on http://localhost:8000

## Step 2: Frontend Setup

1. Open a new terminal in the project root
2. Navigate to frontend:
   ```bash
   cd frontend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start development server:
   ```bash
   npm run dev
   ```
   
   Frontend runs on http://localhost:3000

## Step 3: Use the Application

1. Open browser and go to http://localhost:3000
2. Sign up for a new account
3. Fill in trip details:
   - Destination (e.g., "Delhi", "Mumbai", "Goa")
   - Budget in ₹
   - Number of people
   - Number of days
4. Click "Generate Itinerary"
5. View your personalized travel plan!

## Available Destinations

Based on the CSV data, you can use these destinations:
- Delhi
- Mumbai
- Bangalore
- Jaipur
- Goa
- Kerala
- Udaipur

## Troubleshooting

### Backend won't start
- Check if port 8000 is available
- Verify all dependencies are installed
- Check Python version (3.8+)

### Frontend won't start
- Check if port 3000 is available
- Verify Node.js version (16+)
- Run `npm install` again

### No data showing
- Check if CSV files exist in `backend/data/`
- Verify destination name matches CSV data (case-insensitive)
- Check browser console for errors

### Gemini API errors
- Verify API key is correct in `.env` file
- Check API key has proper permissions
- App will fallback to template itinerary if API fails

