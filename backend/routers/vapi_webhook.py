from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import os
import json
from datetime import datetime

router = APIRouter()

# In-memory storage (replace with database in production)
feedback_store: Dict[str, Any] = {}

class VapiMessage(BaseModel):
    role: str
    content: str
    timestamp: Optional[float] = None

class VapiWebhookPayload(BaseModel):
    type: str
    call: Optional[Dict[str, Any]] = None
    transcript: Optional[List[VapiMessage]] = None
    session_id: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

@router.post("/webhook")
async def vapi_webhook(
    payload: Dict[str, Any],
    x_vapi_secret: Optional[str] = Header(None)
):
    """
    Receive webhook from Vapi when call ends.
    Vapi sends the full transcript here.
    """
    print("📥 Received Vapi webhook:")
    print(json.dumps(payload, indent=2))
    
    # Validate webhook secret (optional but recommended)
    expected_secret = os.getenv("VAPI_WEBHOOK_SECRET")
    if expected_secret and x_vapi_secret != expected_secret:
        raise HTTPException(status_code=401, detail="Invalid webhook secret")
    
    # Extract relevant data
    event_type = payload.get("type", "")
    
    if event_type == "end-of-call-report":
        # Extract transcript and metadata
        call_data = payload.get("call", {})
        messages = payload.get("messages", [])
        session_id = call_data.get("id", f"session_{datetime.now().timestamp()}")
        
        # Convert messages to our format
        transcript = []
        for msg in messages:
            if msg.get("role") in ["user", "assistant"]:
                transcript.append({
                    "speaker": "user" if msg["role"] == "user" else "agent",
                    "text": msg.get("content", ""),
                    "timestamp": msg.get("timestamp", datetime.now().timestamp())
                })
        
        # Store for later retrieval
        feedback_store[session_id] = {
            "transcript": transcript,
            "call_data": call_data,
            "received_at": datetime.now().isoformat(),
            "processed": False
        }
        
        print(f"✅ Stored transcript for session: {session_id}")
        print(f"📝 Transcript length: {len(transcript)} messages")
        
        return {"status": "received", "session_id": session_id}
    
    return {"status": "ignored", "type": event_type}

@router.get("/sessions")
async def list_sessions():
    """List all stored sessions"""
    return {
        "sessions": [
            {
                "session_id": sid,
                "received_at": data["received_at"],
                "message_count": len(data["transcript"])
            }
            for sid, data in feedback_store.items()
        ]
    }

@router.get("/transcript/{session_id}")
async def get_transcript(session_id: str):
    """Get transcript for a specific session"""
    if session_id not in feedback_store:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return {
        "session_id": session_id,
        "transcript": feedback_store[session_id]["transcript"],
        "received_at": feedback_store[session_id]["received_at"]
    }
