import google.generativeai as genai
import os
from dotenv import load_dotenv
import json
from pathlib import Path
from services.data_service import load_hotels, load_transport, load_places, load_food

# Get .env file path from venv directory
# Path: D:\RoboTour_new\venv\.env
_backend_dir = Path(__file__).parent.parent
_project_root = _backend_dir.parent
_env_file = _project_root / "venv" / ".env"

# Load .env file from venv directory
load_dotenv(dotenv_path=_env_file)

def get_gemini_api_key():
    """Get Gemini API key from environment, reloading .env if needed"""
    load_dotenv(dotenv_path=_env_file, override=True)  # Reload .env file from venv
    return os.getenv("GEMINI_API_KEY", "")

def configure_gemini():
    """Configure Gemini API with current API key"""
    api_key = get_gemini_api_key()
    if api_key:
        genai.configure(api_key=api_key)
    return api_key

# Initial configuration
GEMINI_API_KEY = configure_gemini()

def generate_itinerary(destination: str, days: int, people: int, budget: float, 
                      hotels_data: list, transport_data: list, places_data: list, 
                      food_data: list) -> dict:
    """Generate a detailed itinerary using Gemini AI"""
    
    # Check API key dynamically
    api_key = get_gemini_api_key()
    if not api_key:
        # Fallback to template-based itinerary if API key not available
        return generate_template_itinerary(destination, days, people, budget, 
                                          hotels_data, transport_data, places_data, food_data)
    
    try:
        # Ensure Gemini is configured with latest API key
        configure_gemini()
        # Use gemini-2.5-flash for faster responses, or gemini-2.5-pro for better quality
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        # Prepare detailed CSV data for the prompt
        hotels_details = json.dumps(hotels_data[:10], indent=2) if hotels_data else "No hotels available"
        transport_details = json.dumps(transport_data[:10], indent=2) if transport_data else "No transport available"
        places_details = json.dumps(places_data[:15], indent=2) if places_data else "No places available"
        food_details = json.dumps(food_data[:10], indent=2) if food_data else "No restaurants available"
        
        prompt = f"""You are an expert travel planner. Create a detailed {days}-day travel itinerary for {people} person(s) visiting {destination} with a total budget of ₹{budget:,.0f}.

IMPORTANT: Use the actual data provided below when creating the itinerary. Reference specific hotels, places, and restaurants from the data when relevant.

Available Hotels Data ({len(hotels_data)} options):
{hotels_details}

Available Transport Data ({len(transport_data)} options):
{transport_details}

Available Places to Visit ({len(places_data)} attractions):
{places_details}

Available Food/Restaurants ({len(food_data)} options):
{food_details}

Create a comprehensive day-wise itinerary that includes:
1. Day-by-day schedule with timings (be realistic about travel times)
2. Recommended hotels from the AVAILABLE HOTELS DATA above - use actual hotel names, prices, and details
3. Sightseeing places to visit each day from the AVAILABLE PLACES DATA - use actual place names, entry fees, and visit durations
4. Local food recommendations from the AVAILABLE FOOD DATA - use actual restaurant names and specialties
5. Transport options between locations from the AVAILABLE TRANSPORT DATA - use actual transport types, prices, and durations
6. Safety tips specific to {destination}
7. Packing list suggestions based on the destination
8. Budget breakdown per day (ensure total stays within ₹{budget:,.0f})

IMPORTANT RULES:
- Always use actual data from the CSV files provided above
- If a specific hotel/place/restaurant is mentioned in the data, use its exact name, price, and details
- If data is not available for something, use your knowledge but mention it's a general recommendation
- Ensure the budget is realistic and stays within the total budget
- Make the itinerary practical and achievable

Format your response as a JSON object with this structure:
{{
  "summary": "Brief overview of the trip",
  "days": [
    {{
      "day": 1,
      "date": "Day 1",
      "activities": [
        {{
          "time": "09:00",
          "activity": "Activity name",
          "description": "Detailed description",
          "location": "Location name",
          "estimated_cost": 500
        }}
      ],
      "accommodation": "Hotel recommendation",
      "meals": ["Breakfast", "Lunch", "Dinner recommendations"],
      "transport": "Transport mode and details"
    }}
  ],
  "safety_tips": ["Tip 1", "Tip 2"],
  "packing_list": ["Item 1", "Item 2"],
  "budget_breakdown": {{
    "accommodation": 0,
    "transport": 0,
    "food": 0,
    "sightseeing": 0,
    "miscellaneous": 0,
    "total": 0
  }}
}}

Make it practical, engaging, and budget-conscious. Ensure activities are realistic for the number of days."""
        
        response = model.generate_content(prompt)
        response_text = response.text
        
        # Try to extract JSON from response
        try:
            # Remove markdown code blocks if present
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0]
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0]
            
            itinerary = json.loads(response_text.strip())
            return itinerary
        except json.JSONDecodeError:
            # If JSON parsing fails, create structured response from text
            return parse_text_to_itinerary(response_text, destination, days, people, budget)
    
    except Exception as e:
        print(f"Error with Gemini API: {e}")
        return generate_template_itinerary(destination, days, people, budget, 
                                          hotels_data, transport_data, places_data, food_data)

def parse_text_to_itinerary(text: str, destination: str, days: int, people: int, budget: float) -> dict:
    """Parse text response into structured itinerary"""
    return generate_template_itinerary(destination, days, people, budget, [], [], [], [])

def generate_template_itinerary(destination: str, days: int, people: int, budget: float,
                               hotels_data: list, transport_data: list, places_data: list,
                               food_data: list) -> dict:
    """Generate a template-based itinerary when Gemini is not available"""
    
    daily_budget = budget / days
    per_person_budget = daily_budget / people if people > 0 else daily_budget
    
    days_list = []
    for day in range(1, days + 1):
        days_list.append({
            "day": day,
            "date": f"Day {day}",
            "activities": [
                {
                    "time": "09:00",
                    "activity": f"Morning sightseeing in {destination}",
                    "description": f"Explore the beautiful attractions of {destination}",
                    "location": destination,
                    "estimated_cost": int(per_person_budget * 0.2)
                },
                {
                    "time": "14:00",
                    "activity": "Lunch break",
                    "description": "Enjoy local cuisine",
                    "location": destination,
                    "estimated_cost": int(per_person_budget * 0.15)
                },
                {
                    "time": "16:00",
                    "activity": "Evening exploration",
                    "description": "Continue exploring the city",
                    "location": destination,
                    "estimated_cost": int(per_person_budget * 0.1)
                }
            ],
            "accommodation": hotels_data[0]['name'] if hotels_data else "Recommended hotel",
            "meals": ["Local breakfast", "Traditional lunch", "Regional dinner"],
            "transport": transport_data[0]['type'] if transport_data else "Local transport"
        })
    
    return {
        "summary": f"A {days}-day adventure in {destination} for {people} person(s) with a budget of ₹{budget:,.0f}",
        "days": days_list,
        "safety_tips": [
            "Keep important documents safe",
            "Stay hydrated",
            "Be aware of your surroundings",
            "Keep emergency contacts handy",
            f"Research local customs in {destination}"
        ],
        "packing_list": [
            "Valid ID and travel documents",
            "Comfortable walking shoes",
            "Weather-appropriate clothing",
            "First aid kit",
            "Power bank and chargers",
            "Reusable water bottle",
            "Sunscreen and hat",
            "Cash and cards"
        ],
        "budget_breakdown": {
            "accommodation": int(budget * 0.4),
            "transport": int(budget * 0.3),
            "food": int(budget * 0.2),
            "sightseeing": int(budget * 0.05),
            "miscellaneous": int(budget * 0.05),
            "total": int(budget)
        }
    }

def chat_with_travel_data(user_message: str, conversation_history: list = None) -> str:
    """
    Chat function that uses Gemini AI with CSV data to answer travel-related questions.
    Supports Hinglish (Hindi-English mix) and provides human-like responses.
    """
    # Check API key dynamically
    api_key = get_gemini_api_key()
    if not api_key:
        return "I'm sorry, but the AI service is not configured. Please contact support."
    
    try:
        # Ensure Gemini is configured with latest API key
        configure_gemini()
        # Use gemini-2.5-flash for faster responses, or gemini-2.5-pro for better quality
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        # Load all CSV data for context
        all_hotels = load_hotels()
        all_transport = load_transport()
        all_places = load_places()
        all_food = load_food()
        
        # Prepare CSV data summary for context
        csv_context = f"""
Available Travel Data:
- Hotels: {len(all_hotels)} hotels across multiple cities
- Transport: {len(all_transport)} transport options (Flights, Trains, Buses)
- Places: {len(all_places)} tourist attractions and places to visit
- Food: {len(all_food)} restaurants and food options

Sample Hotels: {json.dumps(all_hotels[:5], indent=2) if len(all_hotels) > 0 else "None"}
Sample Transport: {json.dumps(all_transport[:5], indent=2) if len(all_transport) > 0 else "None"}
Sample Places: {json.dumps(all_places[:5], indent=2) if len(all_places) > 0 else "None"}
Sample Food: {json.dumps(all_food[:5], indent=2) if len(all_food) > 0 else "None"}
"""
        
        # Build conversation history
        conversation_text = ""
        if conversation_history:
            for msg in conversation_history[-5:]:  # Last 5 messages for context
                role = "User" if msg.get("role") == "user" else "Assistant"
                conversation_text += f"{role}: {msg.get('content', '')}\n"
        
        # Create prompt with instructions for human-like, Hinglish-supporting responses
        system_prompt = """You are a friendly and helpful AI travel assistant for RoboTour. Your name is Robo. 
You help users with travel planning, booking information, destination recommendations, and travel-related questions.

IMPORTANT INSTRUCTIONS:
1. Respond in a natural, conversational, and human-like manner - as if you're a friendly travel expert talking to a friend
2. Understand and respond to Hinglish (Hindi-English mix) naturally. For example:
   - "Delhi mein kya dekhna chahiye?" should be understood as "What should I see in Delhi?"
   - "Mumbai ka best hotel kaun sa hai?" should be understood as "What is the best hotel in Mumbai?"
   - Respond in English but acknowledge Hinglish naturally
3. Use the CSV data provided when answering questions. If the data has relevant information, use it.
4. If CSV data doesn't have the answer, use your own knowledge to help the user
5. Be warm, enthusiastic, and helpful. Use emojis occasionally but not excessively
6. If asked about specific cities, hotels, places, or food from the CSV data, provide detailed information from that data
7. Keep responses concise but informative (2-4 sentences typically)
8. If you don't know something, admit it honestly and suggest alternatives

Conversation History:
""" + conversation_text + f"""

Current User Message: {user_message}

CSV Data Context:
{csv_context}

Now provide a helpful, natural, and human-like response to the user's question:"""
        
        response = model.generate_content(system_prompt)
        
        # Handle different response formats
        if hasattr(response, 'text'):
            return response.text.strip()
        elif hasattr(response, 'candidates') and len(response.candidates) > 0:
            if hasattr(response.candidates[0], 'content'):
                if hasattr(response.candidates[0].content, 'parts'):
                    return response.candidates[0].content.parts[0].text.strip()
        elif isinstance(response, str):
            return response.strip()
        else:
            return str(response).strip()
    
    except Exception as e:
        error_msg = str(e)
        print(f"Error with Gemini chat: {error_msg}")
        print(f"Error type: {type(e).__name__}")
        import traceback
        traceback.print_exc()
        
        # Provide more helpful error messages
        if "API_KEY" in error_msg or "api key" in error_msg.lower():
            return "I'm sorry, but the API key is not configured correctly. Please check your settings and add a valid Gemini API key."
        elif "quota" in error_msg.lower() or "limit" in error_msg.lower():
            return "I've reached my usage limit. Please try again later or check your API quota."
        else:
            return f"I apologize, but I encountered an error: {error_msg[:100]}. Please try again or contact support."

