from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ResumeData(BaseModel):
    skills: List[str]
    projects: List[Dict[str, Any]]
    experience: List[Dict[str, Any]]
    education: List[Dict[str, Any]]
    raw_text: str

class QuestionRequest(BaseModel):
    resume_data: ResumeData
    job_role: str = "Software Engineer"
    difficulty: str = "Medium"

class QuestionResponse(BaseModel):
    questions: List[str]

class TokenRequest(BaseModel):
    room_name: str
    participant_name: str

class TokenResponse(BaseModel):
    token: str

class FeedbackRequest(BaseModel):
    transcript: List[Dict[str, str]] # List of {speaker: "agent"|"user", text: "..."}
    resume_data: ResumeData

class FeedbackResponse(BaseModel):
    summary: str
    strengths: List[str]
    weaknesses: List[str]
    score: int
    improvement_plan: str
