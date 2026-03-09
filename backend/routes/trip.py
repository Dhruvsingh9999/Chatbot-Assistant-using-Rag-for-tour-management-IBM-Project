from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent))
from services.data_service import get_destination_data
from services.gemini_service import generate_itinerary
from services.plan_service import save_plan, load_plans, get_plan

router = APIRouter(prefix="/api/trip", tags=["trip"])

class TripRequest(BaseModel):
    user_id: int
    destination: str
    budget: float
    people: int
    days: int

@router.post("/plan")
async def create_trip_plan(trip: TripRequest):
    """Create a travel itinerary plan"""
    try:
        # Get destination data from CSV files
        destination_data = get_destination_data(
            destination=trip.destination,
            budget=trip.budget,
            days=trip.days,
            people=trip.people
        )
        
        # Generate AI itinerary
        itinerary = generate_itinerary(
            destination=trip.destination,
            days=trip.days,
            people=trip.people,
            budget=trip.budget,
            hotels_data=destination_data['hotels'],
            transport_data=destination_data['transport'],
            places_data=destination_data['places'],
            food_data=destination_data['food']
        )
        
        # Merge CSV data with AI itinerary
        result = {
            "itinerary": itinerary,
            "hotels": destination_data['hotels'],
            "transport": destination_data['transport'],
            "places": destination_data['places'],
            "food": destination_data['food']
        }
        
        # Save plan to CSV
        saved_plan = save_plan(
            user_id=trip.user_id,
            destination=trip.destination,
            budget=trip.budget,
            people=trip.people,
            days=trip.days,
            itinerary=result
        )
        
        return {
            "message": "Trip plan generated successfully",
            "plan_id": saved_plan['id'],
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating trip plan: {str(e)}")


@router.get("/user/{user_id}")
async def get_user_plans(user_id: int):
    """Get all saved trip plans for a user (previous trip outputs)."""
    try:
        df = load_plans(user_id=user_id)

        if df.empty:
            return {"plans": []}

        # Return a lightweight summary list for the planner page
        plans = []
        for _, row in df.iterrows():
            plans.append(
                {
                    "id": int(row["id"]),
                    "user_id": int(row["user_id"]),
                    "destination": row["destination"],
                    "budget": float(row["budget"]),
                    "people": int(row["people"]),
                    "days": int(row["days"]),
                    "created_at": row["created_at"],
                }
            )

        # Sort newest first
        plans.sort(key=lambda p: p["created_at"], reverse=True)

        return {"plans": plans}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching user plans: {str(e)}")


@router.get("/plan/{plan_id}")
async def get_trip_plan(plan_id: int, user_id: int | None = None):
    """Get a specific saved trip plan with full itinerary."""
    try:
        plan = get_plan(plan_id=plan_id, user_id=user_id)

        if not plan:
            raise HTTPException(status_code=404, detail="Plan not found")

        return {"plan": plan}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching trip plan: {str(e)}")

