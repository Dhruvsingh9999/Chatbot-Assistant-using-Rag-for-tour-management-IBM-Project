import random
import time
from datetime import datetime
from typing import Dict

def process_payment(
    booking_id: int,
    amount: float,
    payment_method: str,  # 'card', 'upi', 'netbanking', 'wallet'
    card_number: str = None,
    card_holder: str = None,
    expiry: str = None,
    cvv: str = None,
    upi_id: str = None
) -> Dict:
    """
    Process a fake/dummy payment for the booking system.
    This simulates a payment gateway but doesn't actually charge anything.
    """
    
    # Basic validation for demo (optional - can be removed for simpler demo)
    if payment_method == 'card':
        if not card_number or not card_holder or not expiry or not cvv:
            return {
                'success': False,
                'transaction_id': None,
                'amount': amount,
                'payment_method': payment_method,
                'status': 'failed',
                'message': 'Please fill in all card details.',
                'timestamp': datetime.now().isoformat(),
                'booking_id': booking_id
            }
    elif payment_method == 'upi':
        if not upi_id or '@' not in upi_id:
            return {
                'success': False,
                'transaction_id': None,
                'amount': amount,
                'payment_method': payment_method,
                'status': 'failed',
                'message': 'Please enter a valid UPI ID (e.g., name@paytm).',
                'timestamp': datetime.now().isoformat(),
                'booking_id': booking_id
            }
    
    # Simulate payment processing delay
    time.sleep(0.5)
    
    # Generate fake transaction details
    transaction_id = f"TXN{random.randint(100000, 999999)}{int(datetime.now().timestamp())}"
    
    # For demo purposes, always succeed (100% success rate)
    # In a real scenario, this would call an actual payment gateway
    # You can change this to simulate failures: payment_success = random.random() > 0.1  # 90% success rate
    payment_success = True  # Always succeed for demo
    
    if payment_success:
        return {
            'success': True,
            'transaction_id': transaction_id,
            'amount': amount,
            'payment_method': payment_method,
            'status': 'completed',
            'message': 'Payment processed successfully',
            'timestamp': datetime.now().isoformat(),
            'booking_id': booking_id
        }
    else:
        return {
            'success': False,
            'transaction_id': None,
            'amount': amount,
            'payment_method': payment_method,
            'status': 'failed',
            'message': 'Payment failed. Please try again or use a different payment method.',
            'timestamp': datetime.now().isoformat(),
            'booking_id': booking_id
        }

def verify_payment(transaction_id: str) -> Dict:
    """Verify a payment transaction (fake verification)"""
    # In a real scenario, this would verify with the payment gateway
    return {
        'verified': True,
        'transaction_id': transaction_id,
        'status': 'completed'
    }

