import pandas as pd
import json
from pathlib import Path
from datetime import datetime

DATA_DIR = Path(__file__).parent.parent / "data"
PLANS_FILE = DATA_DIR / "plans.csv"

def load_plans(user_id: int = None):
    """Load plans from CSV, optionally filtered by user_id"""
    if not PLANS_FILE.exists() or PLANS_FILE.stat().st_size == 0:
        return pd.DataFrame(columns=['id', 'user_id', 'destination', 'budget', 'people', 'days', 'itinerary_json', 'created_at'])
    
    df = pd.read_csv(PLANS_FILE)
    
    if user_id:
        df = df[df['user_id'] == user_id]
    
    return df

def save_plan(user_id: int, destination: str, budget: float, people: int, 
              days: int, itinerary: dict) -> dict:
    """Save a travel plan to CSV"""
    df = load_plans()
    
    if df.empty:
        plan_id = 1
    else:
        plan_id = int(df['id'].max()) + 1
    
    new_plan = pd.DataFrame([{
        'id': plan_id,
        'user_id': user_id,
        'destination': destination,
        'budget': budget,
        'people': people,
        'days': days,
        'itinerary_json': json.dumps(itinerary),
        'created_at': datetime.now().isoformat()
    }])
    
    df = pd.concat([df, new_plan], ignore_index=True)
    df.to_csv(PLANS_FILE, index=False)
    
    return {
        'id': plan_id,
        'user_id': user_id,
        'destination': destination,
        'budget': budget,
        'people': people,
        'days': days,
        'itinerary': itinerary,
        'created_at': new_plan.iloc[0]['created_at']
    }

def get_plan(plan_id: int, user_id: int = None):
    """Get a specific plan by ID"""
    df = load_plans(user_id)
    
    if df.empty:
        return None
    
    plan = df[df['id'] == plan_id]
    
    if plan.empty:
        return None
    
    plan = plan.iloc[0]
    
    return {
        'id': int(plan['id']),
        'user_id': int(plan['user_id']),
        'destination': plan['destination'],
        'budget': float(plan['budget']),
        'people': int(plan['people']),
        'days': int(plan['days']),
        'itinerary': json.loads(plan['itinerary_json']),
        'created_at': plan['created_at']
    }

