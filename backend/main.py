from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

from routers import livekit_token, vapi_webhook, feedback

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(livekit_token.router, prefix="/api/livekit", tags=["livekit"])
app.include_router(vapi_webhook.router, prefix="/api/vapi", tags=["vapi"])
app.include_router(feedback.router, prefix="/api/feedback", tags=["feedback"])

@app.get("/")
def read_root():
    return {"message": "AI Interview Partner Backend is running"}
