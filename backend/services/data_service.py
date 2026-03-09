import pandas as pd
from pathlib import Path

DATA_DIR = Path(__file__).parent.parent / "data"

def load_hotels(city: str = None, max_price: float = None):
    """Load hotels from CSV, optionally filtered by city and max price"""
    df = pd.read_csv(DATA_DIR / "hotels.csv")
    
    if city:
        df = df[df['city'].str.lower() == city.lower()]
    
    if max_price:
        df = df[df['price_per_night'] <= max_price]
    
    if df.empty:
        return []
    return df.to_dict('records')

def load_transport(from_city: str = None, to_city: str = None, max_price: float = None):
    """Load transport options from CSV, optionally filtered by cities and max price"""
    df = pd.read_csv(DATA_DIR / "transport.csv")
    
    if from_city:
        df = df[df['from_city'].str.lower() == from_city.lower()]
    
    if to_city:
        df = df[df['to_city'].str.lower() == to_city.lower()]
    
    if max_price:
        df = df[df['price'] <= max_price]
    
    if df.empty:
        return []
    return df.to_dict('records')

def load_places(city: str = None):
    """Load places to visit from CSV, optionally filtered by city"""
    df = pd.read_csv(DATA_DIR / "places.csv")
    
    if city:
        df = df[df['city'].str.lower() == city.lower()]
    
    if df.empty:
        return []
    return df.to_dict('records')

def load_food(city: str = None, max_price: float = None):
    """Load food options from CSV, optionally filtered by city and max price"""
    df = pd.read_csv(DATA_DIR / "food.csv")
    
    if city:
        df = df[df['city'].str.lower() == city.lower()]
    
    if max_price:
        # Assuming price_range is the average price, filter by it
        df = df[df['price_range'] <= max_price]
    
    if df.empty:
        return []
    return df.to_dict('records')

def get_destination_data(destination: str, budget: float, days: int = 1, people: int = 1):
    """Get all data for a destination within budget"""
    # Calculate budget allocation
    # Hotels: 40% of total budget, divided by days (per night cost)
    hotel_budget_per_night = (budget * 0.4) / days if days > 0 else budget * 0.4
    
    # Transport: 30% of total budget (one-time or round trip)
    transport_budget = budget * 0.3
    
    # Food: 20% of total budget, per person per day average
    food_budget_per_person = (budget * 0.2) / (days * people) if (days * people) > 0 else budget * 0.2
    
    return {
        'hotels': load_hotels(city=destination, max_price=hotel_budget_per_night),
        'transport': load_transport(to_city=destination, max_price=transport_budget),
        'places': load_places(city=destination),
        'food': load_food(city=destination, max_price=food_budget_per_person * 3)  # 3 meals per day
    }

