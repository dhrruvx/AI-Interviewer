from fastapi import APIRouter, HTTPException
from livekit import api
import os
from models.schemas import TokenRequest, TokenResponse

router = APIRouter()

@router.post("/token", response_model=TokenResponse)
async def get_token(request: TokenRequest):
    api_key = os.getenv("LIVEKIT_API_KEY")
    api_secret = os.getenv("LIVEKIT_API_SECRET")

    if not api_key or not api_secret:
        raise HTTPException(status_code=500, detail="LiveKit credentials not configured")

    grant = api.VideoGrants(room_join=True, room=request.room_name)
    access_token = api.AccessToken(api_key, api_secret) \
        .with_identity(request.participant_name) \
        .with_name(request.participant_name) \
        .with_grants(grant)
    
    token = access_token.to_jwt()
    
    return TokenResponse(token=token)
