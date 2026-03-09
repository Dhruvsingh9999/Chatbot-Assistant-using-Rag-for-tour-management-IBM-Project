"""
Quick test script to verify the backend server can start
Run this to check if all dependencies are installed correctly
"""
import sys
from pathlib import Path

# Add current directory to path
sys.path.insert(0, str(Path(__file__).parent))

try:
    print("Testing imports...")
    from routes import auth, trip, data, booking
    print("[OK] All routes imported successfully")
    
    from services.booking_service import create_booking, load_bookings
    print("[OK] Booking service imported successfully")
    
    from services.payment_service import process_payment
    print("[OK] Payment service imported successfully")
    
    from main import app
    print("[OK] FastAPI app imported successfully")
    
    print("\n[SUCCESS] All imports successful! Backend is ready to run.")
    print("\nTo start the server, run:")
    print("  python main.py")
    print("\nOr:")
    print("  uvicorn main:app --reload")
    
except ImportError as e:
    print(f"[ERROR] Import error: {e}")
    print("\nPlease install dependencies:")
    print("  pip install -r requirements.txt")
    sys.exit(1)
except Exception as e:
    print(f"[ERROR] Error: {e}")
    sys.exit(1)

