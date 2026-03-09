from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent))
from services.booking_service import create_booking, get_booking, update_booking_payment, load_bookings
from services.payment_service import process_payment

router = APIRouter(prefix="/api/booking", tags=["booking"])

class BookingRequest(BaseModel):
    user_id: int
    booking_type: str  # 'hotel', 'flight', 'train', 'bus'
    item_id: int
    item_name: str
    from_city: Optional[str] = None
    to_city: Optional[str] = None
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    guests: int = 1
    total_price: float

class PaymentRequest(BaseModel):
    booking_id: int
    amount: float
    payment_method: str  # 'card', 'upi', 'netbanking', 'wallet'
    card_number: Optional[str] = None
    card_holder: Optional[str] = None
    expiry: Optional[str] = None
    cvv: Optional[str] = None
    upi_id: Optional[str] = None

@router.post("/create")
async def create_new_booking(booking: BookingRequest):
    """Create a new booking"""
    try:
        if booking.booking_type not in ['hotel', 'flight', 'train', 'bus']:
            raise HTTPException(status_code=400, detail="Invalid booking type")
        
        new_booking = create_booking(
            user_id=booking.user_id,
            booking_type=booking.booking_type,
            item_id=booking.item_id,
            item_name=booking.item_name,
            from_city=booking.from_city,
            to_city=booking.to_city,
            check_in=booking.check_in,
            check_out=booking.check_out,
            guests=booking.guests,
            total_price=booking.total_price
        )
        
        return {
            "message": "Booking created successfully",
            "booking": new_booking
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating booking: {str(e)}")

@router.get("/user/{user_id}")
async def get_user_bookings(user_id: int):
    """Get all bookings for a user"""
    try:
        df = load_bookings(user_id=user_id)
        
        if df.empty:
            return {"bookings": []}
        
        bookings = df.to_dict('records')
        # Convert numeric fields
        for booking in bookings:
            booking['id'] = int(booking['id'])
            booking['user_id'] = int(booking['user_id'])
            booking['item_id'] = int(booking['item_id'])
            booking['guests'] = int(booking['guests'])
            booking['total_price'] = float(booking['total_price'])
        
        return {"bookings": bookings}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching bookings: {str(e)}")

@router.get("/{booking_id}")
async def get_booking_by_id(booking_id: int):
    """Get a specific booking by ID"""
    try:
        booking = get_booking(booking_id)
        
        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        return {"booking": booking}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching booking: {str(e)}")

@router.post("/payment")
async def process_booking_payment(payment: PaymentRequest):
    """Process payment for a booking"""
    try:
        # Verify booking exists
        booking = get_booking(payment.booking_id)
        
        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        if booking['payment_status'] == 'paid':
            raise HTTPException(status_code=400, detail="Booking already paid")
        
        # Process payment (fake payment gateway)
        payment_result = process_payment(
            booking_id=payment.booking_id,
            amount=payment.amount,
            payment_method=payment.payment_method,
            card_number=payment.card_number,
            card_holder=payment.card_holder,
            expiry=payment.expiry,
            cvv=payment.cvv,
            upi_id=payment.upi_id
        )

        # Prepare details string for history (e.g. UPI ID or last 4 digits of card)
        payment_details = ""
        if payment.payment_method == "upi" and payment.upi_id:
            payment_details = payment.upi_id
        elif payment.payment_method == "card" and payment.card_number:
            last4 = payment.card_number[-4:]
            payment_details = f"Card ending {last4}"
        
        # Update booking payment status if payment successful
        if payment_result['success']:
            update_booking_payment(
                payment.booking_id,
                payment_status='paid',
                payment_method=payment.payment_method,
                payment_details=payment_details
            )
            payment_result['booking'] = get_booking(payment.booking_id)
        
        return payment_result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing payment: {str(e)}")

