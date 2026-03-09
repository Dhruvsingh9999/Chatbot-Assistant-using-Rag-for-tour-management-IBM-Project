from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent))
from services.gemini_service import chat_with_travel_data

router = APIRouter(prefix="/api/chat", tags=["chat"])

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[ChatMessage]] = []

class ChatResponse(BaseModel):
    response: str
    success: bool

@router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat endpoint that uses Gemini AI with CSV data"""
    try:
        # Convert conversation history to dict format
        history = []
        if request.conversation_history:
            for msg in request.conversation_history:
                history.append({
                    "role": msg.role,
                    "content": msg.content
                })
        
        # Get response from Gemini
        response = chat_with_travel_data(
            user_message=request.message,
            conversation_history=history
        )
        
        return ChatResponse(
            response=response,
            success=True
        )
    except Exception as e:
        import traceback
        error_detail = str(e)
        traceback.print_exc()
        # Return error as response instead of raising exception so frontend can display it
        return ChatResponse(
            response=f"I encountered an error: {error_detail}. Please try again.",
            success=False
        )

