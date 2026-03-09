import pandas as pd
import hashlib
import os
from pathlib import Path

DATA_DIR = Path(__file__).parent.parent / "data"
USERS_FILE = DATA_DIR / "users.csv"

def hash_password(password: str) -> str:
    """Hash a password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, password_hash: str) -> bool:
    """Verify a password against its hash"""
    return hash_password(password) == password_hash

def load_users():
    """Load users from CSV file"""
    if not USERS_FILE.exists() or os.path.getsize(USERS_FILE) == 0:
        return pd.DataFrame(columns=['id', 'username', 'email', 'password_hash'])
    return pd.read_csv(USERS_FILE)

def save_users(df: pd.DataFrame):
    """Save users to CSV file"""
    df.to_csv(USERS_FILE, index=False)

def create_user(username: str, email: str, password: str) -> dict:
    """Create a new user"""
    df = load_users()
    
    # Check if username or email already exists
    if not df.empty:
        if username in df['username'].values:
            raise ValueError("Username already exists")
        if email in df['email'].values:
            raise ValueError("Email already exists")
        user_id = df['id'].max() + 1
    else:
        user_id = 1
    
    password_hash = hash_password(password)
    new_user = pd.DataFrame([{
        'id': user_id,
        'username': username,
        'email': email,
        'password_hash': password_hash
    }])
    
    df = pd.concat([df, new_user], ignore_index=True)
    save_users(df)
    
    return {
        'id': user_id,
        'username': username,
        'email': email
    }

def authenticate_user(username: str, password: str) -> dict:
    """Authenticate a user"""
    df = load_users()
    
    if df.empty:
        raise ValueError("Invalid credentials")
    
    user = df[df['username'] == username]
    
    if user.empty:
        raise ValueError("Invalid credentials")
    
    user = user.iloc[0]
    
    if not verify_password(password, user['password_hash']):
        raise ValueError("Invalid credentials")
    
    return {
        'id': int(user['id']),
        'username': user['username'],
        'email': user['email']
    }

