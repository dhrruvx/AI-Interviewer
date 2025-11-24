# AI Interview Partner

An AI-powered interview practice platform that conducts realistic mock interviews for various job roles using voice interaction, video streaming, and intelligent feedback generation.

## 🎯 Overview

AI Interview Partner helps job seekers practice interviews by simulating real interview scenarios. Users select their target role, engage in a voice-based interview with an AI interviewer, and receive detailed, personalized feedback powered by Google's Gemini AI.

## ✨ Key Features

- **9 Interview Roles**: Software Engineer, Data Scientist, DevOps Engineer, Product Manager, Frontend Developer, Engineering Manager, Sales Representative, Retail Associate, Business Development Manager
- **Voice Interviews**: Natural conversation with AI interviewer powered by Vapi.ai
- **Video Streaming**: Real-time video using LiveKit for realistic interview practice
- **AI-Powered Feedback**: Detailed performance analysis using Google Gemini 2.5 Flash
- **Role-Specific Questions**: Tailored interview questions based on selected role
- **Comprehensive Reports**: Scores, strengths, weaknesses, and improvement plans

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- Next.js 14 (React 18)
- TypeScript
- Tailwind CSS
- Vapi.ai Web SDK (`@vapi-ai/web`)
- LiveKit Client SDK
- Axios for API calls

**Backend:**
- FastAPI (Python)
- Google Gemini API (generative-ai)
- LiveKit Server SDK
- Vapi.ai Webhooks

### System Flow

```
User → Role Selection → Voice Interview (Vapi) + Video (LiveKit) 
     → Transcript Collection → Gemini Analysis → Feedback Report
```

1. **Role Selection**: User chooses target interview role
2. **Interview Session**: 
   - Vapi handles voice conversation with AI interviewer
   - LiveKit streams video for realistic experience
   - Transcript captured in real-time
3. **Feedback Generation**:
   - Vapi webhook sends transcript to backend
   - Gemini API analyzes performance
   - Structured feedback returned to frontend

## 📋 Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- Vapi.ai account and API key
- LiveKit account and credentials
- Google AI Studio API key (Gemini)
- ngrok (for Vapi webhook development)

## 🚀 Setup Instructions

### 1. Clone Repository

```bash
git clone <repository-url>
cd ai-interview
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << EOF
GEMINI_API_KEY=your_gemini_api_key_here
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_URL=wss://your-livekit-url.livekit.cloud
EOF

# Start backend server
python -m uvicorn main:app --reload
```

Backend runs on `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
cat > .env.local << EOF
NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key
NEXT_PUBLIC_VAPI_ASSISTANT_ID=your_vapi_assistant_id
NEXT_PUBLIC_LIVEKIT_URL=wss://your-livekit-url.livekit.cloud
EOF

# Start development server
npm run dev
```

Frontend runs on `http://localhost:3000`

### 4. Vapi Assistant Configuration

1. Go to [Vapi Dashboard](https://dashboard.vapi.ai)
2. Create a new assistant
3. Configure the system prompt with dynamic role variable:

```
You are an expert {{role}} interviewer conducting a professional technical interview.

[Include full prompt from docs/VAPI_SYSTEM_PROMPT.md]
```

4. Set up webhook URL (use ngrok for local development):

```bash
# In a new terminal
ngrok http 8000

# Copy the ngrok URL and set in Vapi:
# https://your-ngrok-url.ngrok-free.app/api/vapi/webhook
```

5. Enable "End of Call Report" in webhook settings

### 5. API Keys Setup

**Gemini API Key:**
1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Create API key
3. Add to `backend/.env`

**Vapi Keys:**
1. Get Public Key from Vapi Dashboard → Account
2. Get Assistant ID from your created assistant
3. Add to `frontend/.env.local`

**LiveKit Credentials:**
1. Create project at [LiveKit Cloud](https://cloud.livekit.io/)
2. Get API Key, Secret, and WebSocket URL
3. Add to both `backend/.env` and `frontend/.env.local`

## 🎨 Design Decisions

### Why Vapi for Voice?
- Superior voice quality and natural conversation flow
- Built-in speech-to-text with Deepgram
- Handles conversation state and turn-taking
- Webhook integration for transcript delivery

### Why Gemini for Feedback?
- Free tier with generous quota
- Excellent at structured output (JSON)
- Strong analytical capabilities for interview evaluation
- Fast response times with 2.5 Flash model

### Why LiveKit for Video?
- Low-latency WebRTC streaming
- Easy integration with React
- Reliable video quality
- Scalable infrastructure

### Role-Based vs Resume-Based
Initially designed for resume parsing, we pivoted to role-based interviews because:
- Simpler user experience (no file upload)
- More focused interview questions
- Easier to maintain and scale
- Better AI prompt engineering

## 📁 Project Structure

```
ai-interview/
├── backend/
│   ├── main.py                 # FastAPI app entry point
│   ├── routers/
│   │   ├── feedback.py         # Gemini feedback generation
│   │   ├── vapi_webhook.py     # Vapi webhook handler
│   │   └── livekit_token.py    # LiveKit token generation
│   └── models/
│       └── schemas.py          # Pydantic models
├── frontend/
│   ├── app/
│   │   ├── page.tsx            # Landing page
│   │   ├── role-selection/     # Role selection page
│   │   ├── interview/          # Interview page
│   │   └── report/             # Feedback report page
│   ├── components/
│   │   ├── vapi/               # Vapi integration components
│   │   ├── LiveKitClient.tsx   # Video streaming
│   │   └── TranscriptPanel.tsx # Transcript display
│   └── hooks/
│       └── useVapi.ts          # Vapi React hook
└── docs/                       # Documentation
```

## 🔧 Configuration

### Environment Variables

**Backend (`backend/.env`):**
- `GEMINI_API_KEY` - Google Gemini API key
- `LIVEKIT_API_KEY` - LiveKit API key
- `LIVEKIT_API_SECRET` - LiveKit API secret
- `LIVEKIT_URL` - LiveKit WebSocket URL

**Frontend (`frontend/.env.local`):**
- `NEXT_PUBLIC_VAPI_PUBLIC_KEY` - Vapi public key
- `NEXT_PUBLIC_VAPI_ASSISTANT_ID` - Vapi assistant ID
- `NEXT_PUBLIC_LIVEKIT_URL` - LiveKit WebSocket URL

## 🧪 Testing

### Test Feedback Generation

```bash
curl -X POST http://localhost:8000/api/feedback/generate \
  -H "Content-Type: application/json" \
  -d '{
    "transcript": [
      {"speaker": "agent", "text": "Tell me about yourself", "timestamp": 123},
      {"speaker": "user", "text": "I am a software engineer", "timestamp": 124}
    ],
    "role": "Software Engineer"
  }'
```

### Test LiveKit Token

```bash
curl http://localhost:8000/api/livekit/token?room=test-room&participant=test-user
```

## 🐛 Troubleshooting

### Gemini API Returns Mock Data
- Check `GEMINI_API_KEY` is set correctly
- Verify API quota at Google AI Studio
- Check backend logs for JSON parsing errors

### Vapi Not Connecting
- Verify `NEXT_PUBLIC_VAPI_PUBLIC_KEY` is correct
- Check browser console for errors
- Ensure microphone permissions granted

### Video Not Working
- Verify LiveKit credentials in both frontend and backend
- Check browser camera/microphone permissions
- Ensure LiveKit URL is WebSocket (wss://)

### Webhook Not Receiving Data
- Ensure ngrok is running and URL is updated in Vapi
- Check "End of Call Report" is enabled in Vapi
- Verify webhook endpoint returns 200 OK

## 📚 Additional Documentation

- [Vapi System Prompt](docs/VAPI_SYSTEM_PROMPT.md) - Complete AI interviewer prompt
- [Dynamic Role Setup](docs/DYNAMIC_ROLE_SETUP.md) - Configuring role variables
- [Testing Feedback](docs/TESTING_FEEDBACK.md) - Debugging feedback generation
- [Demo Script](DEMO_SCRIPT.md) - 5-7 minute walkthrough guide

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Vapi.ai](https://vapi.ai) for voice AI platform
- [LiveKit](https://livekit.io) for video streaming
- [Google Gemini](https://ai.google.dev/) for AI feedback generation
- [Next.js](https://nextjs.org/) for the React framework
- [FastAPI](https://fastapi.tiangolo.com/) for the backend framework
