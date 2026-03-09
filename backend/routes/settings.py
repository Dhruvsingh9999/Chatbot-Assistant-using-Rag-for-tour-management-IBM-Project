from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
from pathlib import Path
import sys
sys.path.append(str(Path(__file__).parent.parent))

router = APIRouter(prefix="/api/settings", tags=["settings"])

class ApiKeyRequest(BaseModel):
    api_key: str

class ApiKeyResponse(BaseModel):
    success: bool
    message: str

class ApiKeyStatusResponse(BaseModel):
    has_key: bool
    message: str

@router.post("/api-key", response_model=ApiKeyResponse)
async def save_api_key(request: ApiKeyRequest):
    """Save Gemini API key to .env file"""
    try:
        api_key = request.api_key.strip()
        
        if not api_key:
            raise HTTPException(status_code=400, detail="API key cannot be empty")
        
        # Get .env file path from venv directory
        # Path: D:\RoboTour_new\venv\.env
        backend_dir = Path(__file__).parent.parent
        project_root = backend_dir.parent  # Go up from backend to project root
        env_file = project_root / "venv" / ".env"
        
        # Read existing .env file if it exists
        env_vars = {}
        if env_file.exists():
            with open(env_file, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#') and '=' in line:
                        key, value = line.split('=', 1)
                        env_vars[key.strip()] = value.strip()
        
        # Update or add GEMINI_API_KEY
        env_vars['GEMINI_API_KEY'] = api_key
        
        # Write back to .env file
        with open(env_file, 'w') as f:
            for key, value in env_vars.items():
                f.write(f"{key}={value}\n")
        
        # Update the environment variable in the current process
        os.environ['GEMINI_API_KEY'] = api_key
        
        # Reconfigure Gemini with new key
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
        except Exception as e:
            print(f"Warning: Could not reconfigure Gemini: {e}")
        
        return ApiKeyResponse(
            success=True,
            message="API key saved successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving API key: {str(e)}")

@router.get("/api-key/status", response_model=ApiKeyStatusResponse)
async def get_api_key_status():
    """Check if API key is configured"""
    try:
        # Check .env file in venv directory
        # Path: D:\RoboTour_new\venv\.env
        backend_dir = Path(__file__).parent.parent
        project_root = backend_dir.parent  # Go up from backend to project root
        env_file = project_root / "venv" / ".env"
        
        has_key = False
        if env_file.exists():
            with open(env_file, 'r') as f:
                for line in f:
                    if line.strip().startswith('GEMINI_API_KEY='):
                        key_value = line.split('=', 1)[1].strip()
                        if key_value and key_value != 'your_gemini_api_key_here':
                            has_key = True
                            break
        
        # Also check environment variable
        if not has_key:
            env_key = os.getenv("GEMINI_API_KEY", "")
            if env_key and env_key.strip():
                has_key = True
        
        return ApiKeyStatusResponse(
            has_key=has_key,
            message="API key is configured" if has_key else "API key not configured"
        )
    except Exception as e:
        return ApiKeyStatusResponse(
            has_key=False,
            message=f"Error checking API key status: {str(e)}"
        )

