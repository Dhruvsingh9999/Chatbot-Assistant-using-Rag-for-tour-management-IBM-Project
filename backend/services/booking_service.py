import pandas as pd
import json
from pathlib import Path
from datetime import datetime
from typing import Optional

DATA_DIR = Path(__file__).parent.parent / "data"
BOOKINGS_FILE = DATA_DIR / "bookings.csv"

# Define all expected booking columns in one place so we can evolve the schema safely
EXPECTED_COLUMNS = [
    'id',
    'user_id',
    'booking_type',
    'item_id',
    'item_name',
    'from_city',
    'to_city',
    'check_in',
    'check_out',
    'guests',
    'total_price',
    'status',
    'payment_status',
    'payment_method',     # e.g. 'card', 'upi', 'wallet'
    'payment_details',    # e.g. UPI ID or "Card ending 1234"
    'created_at',
]


def _ensure_columns(df: pd.DataFrame) -> pd.DataFrame:
    """
    Make sure the dataframe has all expected columns.
    This lets us safely read older CSV files that don't yet have
    the new payment columns.
    """
    for col in EXPECTED_COLUMNS:
        if col not in df.columns:
            # For numeric fields, default to 0; for others use empty string
            if col in ['id', 'user_id', 'item_id', 'guests', 'total_price']:
                df[col] = 0
            else:
                df[col] = ""

    # Keep a consistent column order
    return df[EXPECTED_COLUMNS]


def load_bookings(user_id: int = None, booking_id: int = None):
    """Load bookings from CSV, optionally filtered by user_id or booking_id"""
    if not BOOKINGS_FILE.exists() or BOOKINGS_FILE.stat().st_size == 0:
        return pd.DataFrame(columns=EXPECTED_COLUMNS)

    df = pd.read_csv(BOOKINGS_FILE)
    df = _ensure_columns(df)

    # Replace NaN values so FastAPI's JSON serialization doesn't fail
    # on float('nan') values when returning bookings.
    string_like_cols = [
        'booking_type',
        'item_name',
        'from_city',
        'to_city',
        'check_in',
        'check_out',
        'status',
        'payment_status',
        'payment_method',
        'payment_details',
        'created_at',
    ]
    for col in string_like_cols:
        if col in df.columns:
            df[col] = df[col].fillna("")

    numeric_cols = ['id', 'user_id', 'item_id', 'guests', 'total_price']
    for col in numeric_cols:
        if col in df.columns:
            df[col] = df[col].fillna(0)

    if user_id:
        df = df[df['user_id'] == user_id]

    if booking_id:
        df = df[df['id'] == booking_id]

    return df

def create_booking(
    user_id: int,
    booking_type: str,  # 'hotel', 'flight', 'train', 'bus'
    item_id: int,
    item_name: str,
    from_city: Optional[str] = None,
    to_city: Optional[str] = None,
    check_in: Optional[str] = None,
    check_out: Optional[str] = None,
    guests: int = 1,
    total_price: float = 0.0
) -> dict:
    """Create a new booking"""
    df = load_bookings()

    if df.empty:
        booking_id = 1
    else:
        booking_id = int(df['id'].max()) + 1

    new_booking = pd.DataFrame([{
        'id': booking_id,
        'user_id': user_id,
        'booking_type': booking_type,
        'item_id': item_id,
        'item_name': item_name,
        'from_city': from_city or '',
        'to_city': to_city or '',
        'check_in': check_in or '',
        'check_out': check_out or '',
        'guests': guests,
        'total_price': total_price,
        'status': 'confirmed',
        'payment_status': 'pending',
        'payment_method': '',
        'payment_details': '',
        'created_at': datetime.now().isoformat()
    }])

    df = pd.concat([df, new_booking], ignore_index=True)
    df = _ensure_columns(df)
    df.to_csv(BOOKINGS_FILE, index=False)

    created_at = new_booking.iloc[0]['created_at']

    return {
        'id': booking_id,
        'user_id': user_id,
        'booking_type': booking_type,
        'item_id': item_id,
        'item_name': item_name,
        'from_city': from_city,
        'to_city': to_city,
        'check_in': check_in,
        'check_out': check_out,
        'guests': guests,
        'total_price': total_price,
        'status': 'confirmed',
        'payment_status': 'pending',
        'payment_method': '',
        'payment_details': '',
        'created_at': created_at,
    }


def update_booking_payment(
    booking_id: int,
    payment_status: str = 'paid',
    payment_method: str = "",
    payment_details: str = "",
):
    """Update booking payment status and store payment method/details for history."""
    df = load_bookings()

    if df.empty:
        return None

    booking = df[df['id'] == booking_id]

    if booking.empty:
        return None

    df.loc[df['id'] == booking_id, 'payment_status'] = payment_status
    if payment_method:
        df.loc[df['id'] == booking_id, 'payment_method'] = payment_method
    if payment_details:
        df.loc[df['id'] == booking_id, 'payment_details'] = payment_details

    df = _ensure_columns(df)
    df.to_csv(BOOKINGS_FILE, index=False)

    updated_booking = df[df['id'] == booking_id].iloc[0]

    return {
        'id': int(updated_booking['id']),
        'user_id': int(updated_booking['user_id']),
        'booking_type': updated_booking['booking_type'],
        'item_id': int(updated_booking['item_id']),
        'item_name': updated_booking['item_name'],
        'from_city': updated_booking['from_city'],
        'to_city': updated_booking['to_city'],
        'check_in': updated_booking['check_in'],
        'check_out': updated_booking['check_out'],
        'guests': int(updated_booking['guests']),
        'total_price': float(updated_booking['total_price']),
        'status': updated_booking['status'],
        'payment_status': updated_booking['payment_status'],
        'payment_method': updated_booking.get('payment_method', ''),
        'payment_details': updated_booking.get('payment_details', ''),
        'created_at': updated_booking['created_at'],
    }

def get_booking(booking_id: int, user_id: int = None):
    """Get a specific booking by ID"""
    df = load_bookings(user_id=user_id, booking_id=booking_id)
    
    if df.empty:
        return None
    
    booking = df.iloc[0]

    return {
        'id': int(booking['id']),
        'user_id': int(booking['user_id']),
        'booking_type': booking['booking_type'],
        'item_id': int(booking['item_id']),
        'item_name': booking['item_name'],
        'from_city': booking['from_city'],
        'to_city': booking['to_city'],
        'check_in': booking['check_in'],
        'check_out': booking['check_out'],
        'guests': int(booking['guests']),
        'total_price': float(booking['total_price']),
        'status': booking['status'],
        'payment_status': booking['payment_status'],
        'payment_method': booking.get('payment_method', ''),
        'payment_details': booking.get('payment_details', ''),
        'created_at': booking['created_at'],
    }

