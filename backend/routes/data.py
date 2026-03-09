from fastapi import APIRouter, Query
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent))
from services.data_service import load_hotels, load_transport, load_places, load_food

router = APIRouter(prefix="/api/data", tags=["data"])

@router.get("/hotels")
async def get_hotels(city: str = Query(None), max_price: float = Query(None)):
    """Get hotels filtered by city and/or max price"""
    hotels = load_hotels(city=city, max_price=max_price)
    return {"hotels": hotels}

@router.get("/transport")
async def get_transport(
    from_city: str = Query(None),
    to_city: str = Query(None),
    max_price: float = Query(None)
):
    """Get transport options filtered by cities and/or max price"""
    transport = load_transport(from_city=from_city, to_city=to_city, max_price=max_price)
    return {"transport": transport}

@router.get("/places")
async def get_places(city: str = Query(None)):
    """Get places to visit filtered by city"""
    places = load_places(city=city)
    return {"places": places}

@router.get("/food")
async def get_food(city: str = Query(None), max_price: float = Query(None)):
    """Get food options filtered by city and/or max price"""
    food = load_food(city=city, max_price=max_price)
    return {"food": food}

