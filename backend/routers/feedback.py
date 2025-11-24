from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
import os
import json
import requests

# Use REST API instead of gRPC to avoid DNS issues
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_AVAILABLE = bool(GEMINI_API_KEY)

if GEMINI_AVAILABLE:
    print("✅ Gemini API key found, using REST API")
else:
    print("⚠️ Gemini API key not found, using mock feedback")

router = APIRouter()

class TranscriptMessage(BaseModel):
    speaker: str
    text: str
    timestamp: float

class FeedbackRequest(BaseModel):
    transcript: List[TranscriptMessage]
    role: str

class FeedbackResponse(BaseModel):
    summary: str
    strengths: List[str]
    weaknesses: List[str]
    score: int
    improvement_plan: str
    technical_accuracy: str
    communication_quality: str

@router.post("/generate", response_model=FeedbackResponse)
async def generate_feedback(request: FeedbackRequest):
    """
    Generate detailed feedback from interview transcript.
    Uses Google Gemini to analyze the conversation.
    """
    
    # Format transcript for analysis
    transcript_messages = request.transcript
    
    # Truncate if transcript is too long (keep first and last messages for context)
    MAX_MESSAGES = 50
    if len(transcript_messages) > MAX_MESSAGES:
        print(f"⚠️ Transcript too long ({len(transcript_messages)} messages), truncating to {MAX_MESSAGES}")
        # Keep first 25 and last 25 messages
        transcript_messages = transcript_messages[:25] + transcript_messages[-25:]
    
    transcript_text = "\n".join([
        f"{msg.speaker.upper()}: {msg.text}"
        for msg in transcript_messages
    ])
    
    prompt = f"""
You are an expert technical interviewer evaluating a {request.role} interview.

Interview Transcript:
{transcript_text}

Analyze this interview and provide detailed feedback. Evaluate:
1. Technical accuracy and depth of knowledge
2. Communication clarity and structure
3. Problem-solving approach
4. Relevant experience and examples
5. Areas for improvement

CRITICAL: Return ONLY valid, well-formed JSON. Ensure all strings are properly escaped and terminated.
Do not include any text before or after the JSON object.

Return ONLY valid JSON with these exact keys:
{{
  "summary": "Overall assessment (2-3 sentences)",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
  "score": <number 0-100>,
  "improvement_plan": "Specific actionable advice",
  "technical_accuracy": "Assessment of technical knowledge",
  "communication_quality": "Assessment of communication skills"
}}
"""

    if GEMINI_AVAILABLE:
        try:
            print(f"📊 Generating feedback for {request.role} interview")
            print(f"📝 Transcript length: {len(request.transcript)} messages")
            print(f"📄 Transcript preview: {transcript_text[:200]}...")
            
            # Use REST API instead of gRPC
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
            
            headers = {
                "Content-Type": "application/json"
            }
            
            payload = {
                "contents": [{
                    "parts": [{
                        "text": prompt
                    }]
                }],
                "generationConfig": {
                    "temperature": 0.7,
                    "topK": 40,
                    "topP": 0.95,
                    "maxOutputTokens": 2048,
                }
            }
            
            print("🌐 Calling Gemini REST API...")
            response = requests.post(url, headers=headers, json=payload, timeout=60)
            
            print(f"📡 Response status: {response.status_code}")
            
            if response.status_code != 200:
                print(f"❌ API returned error: {response.text}")
                raise Exception(f"Gemini API error: {response.status_code}")
            
            response.raise_for_status()
            
            result = response.json()
            print(f"✅ Gemini response received")
            
            # Check if response has expected structure
            if 'candidates' not in result or len(result['candidates']) == 0:
                print(f"❌ Unexpected response structure: {result}")
                raise Exception("No candidates in response")
            
            # Extract text from response
            response_text = result['candidates'][0]['content']['parts'][0]['text'].strip()
            
            print(f"📤 Raw response length: {len(response_text)} chars")
            print(f"📤 Raw response preview: {response_text[:300]}...")
            
            # Remove markdown code blocks if present
            if response_text.startswith("```json"):
                response_text = response_text[7:]
            if response_text.startswith("```"):
                response_text = response_text[3:]
            if response_text.endswith("```"):
                response_text = response_text[:-3]
            
            response_text = response_text.strip()
            
            print(f"🔍 Attempting to parse JSON...")
            
            try:
                data = json.loads(response_text)
            except json.JSONDecodeError as e:
                print(f"⚠️ First parse failed: {e}")
                print(f"Attempting to fix JSON...")
                
                # Try to fix common JSON issues
                # Remove any trailing incomplete strings or objects
                try:
                    # Find the last complete closing brace
                    last_brace = response_text.rfind('}')
                    if last_brace > 0:
                        fixed_text = response_text[:last_brace + 1]
                        print(f"🔧 Truncated to last complete object")
                        data = json.loads(fixed_text)
                    else:
                        raise e
                except:
                    print(f"❌ Could not fix JSON, using mock data")
                    raise e
            
            print(f"✅ Successfully parsed Gemini response")
            print(f"📊 Score: {data.get('score', 'N/A')}")
            
            return FeedbackResponse(
                summary=data.get("summary", ""),
                strengths=data.get("strengths", []),
                weaknesses=data.get("weaknesses", []),
                score=data.get("score", 0),
                improvement_plan=data.get("improvement_plan", ""),
                technical_accuracy=data.get("technical_accuracy", ""),
                communication_quality=data.get("communication_quality", "")
            )
        except requests.exceptions.Timeout:
            print(f"⏱️ Gemini API timeout after 60 seconds")
            print(f"Transcript was too long ({len(request.transcript)} messages)")
        except requests.exceptions.RequestException as e:
            print(f"❌ Gemini API Request Error: {e}")
            if hasattr(e, 'response') and e.response is not None:
                print(f"Response status: {e.response.status_code}")
                print(f"Response body: {e.response.text[:500]}")
            import traceback
            traceback.print_exc()
        except json.JSONDecodeError as e:
            print(f"❌ JSON Parse Error: {e}")
            print(f"Failed to parse response as JSON")
            import traceback
            traceback.print_exc()
        except Exception as e:
            print(f"❌ Gemini API Error: {e}")
            print(f"Error type: {type(e).__name__}")
            import traceback
            traceback.print_exc()
    else:
        print("⚠️ Gemini not available, using mock feedback")
    
    # Mock response if Gemini fails or unavailable
    return FeedbackResponse(
        summary=f"This is a mock feedback for the {request.role} interview. The candidate demonstrated good technical knowledge and communication skills. There were {len(request.transcript)} exchanges in the conversation.",
        strengths=[
            "Clear and structured responses",
            "Good technical vocabulary",
            "Confident delivery"
        ],
        weaknesses=[
            "Could provide more specific examples",
            "Some answers lacked depth",
            "Pacing could be improved"
        ],
        score=75,
        improvement_plan="Practice the STAR method for behavioral questions. Review core technical concepts for your role. Work on providing concrete examples from past experience.",
        technical_accuracy="Demonstrated solid understanding of fundamental concepts. Some advanced topics could use more depth.",
        communication_quality="Clear and articulate. Good pace and tone. Could improve on structuring longer responses."
    )
