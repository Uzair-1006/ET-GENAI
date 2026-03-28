# TaskFlow AI - Multi-Agent Task Extraction Pipeline

A production-ready multi-agent system that transforms meeting transcripts into structured task plans using LangGraph orchestration with self-correction capabilities.

![TaskFlow AI](https://img.shields.io/badge/TaskFlow-AI-brightblue)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green)
![LangGraph](https://img.shields.io/badge/LangGraph-Orchestration-purple)

---

## 🎯 Project Overview

**TaskFlow AI** is a full-stack application featuring:
- **4 specialized AI agents** working in sequence
- **Self-correction loop** for quality improvement
- **Full audit trail** of all agent decisions
- **Modern SaaS frontend** with real-time visualization
- **REST API** for integration

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                           │
│                    http://localhost:3000                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │   Home   │  │  How It  │  │  Agents  │  │Dashboard │  Try It │
│  │  Landing │  │  Works   │  │  Profile │  │  Stats   │  Demo   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └───────┘
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        Backend (FastAPI)                             │
│                     http://localhost:8000                            │
│                      POST /api/process                               │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    LangGraph Workflow                                │
│                                                                     │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐        │
│  │ Parser  │───▶│ Planner │───▶│ Monitor │───▶│Supervisor│       │
│  │ Agent   │    │ Agent   │    │ Agent   │    │ Agent    │       │
│  └─────────┘    └─────────┘    └─────────┘    └────┬────┘        │
│                                                      │              │
│                            ┌─────────────────────────┘              │
│                            │ needs_replan?                          │
│                            ▼                                        │
│                      ┌──────────┐                                   │
│                      │Increment │                                   │
│                      └────┬─────┘                                   │
│                           │                                         │
│                           └─────────────────────────────────────────┘
│                                   (loop back to Planner)            │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
ETGenAIProject/
├── backend/                          # FastAPI Backend
│   ├── main.py                      # Application entry point
│   ├── config.py                    # Settings & configuration
│   ├── requirements.txt              # Python dependencies
│   ├── .env                        # Environment variables
│   │
│   ├── models/                     # Pydantic schemas
│   │   ├── schemas.py              # Request/response models
│   │   └── database.py             # MongoDB connection
│   │
│   ├── routes/                     # API endpoints
│   │   ├── process.py             # POST /api/process
│   │   ├── tasks.py               # GET /api/tasks
│   │   └── logs.py                # GET /api/logs
│   │
│   ├── services/                   # Business logic
│   │   ├── orchestrator.py        # LangGraph orchestration
│   │   ├── state.py               # GraphState definition
│   │   ├── task_repository.py     # Task CRUD
│   │   ├── log_repository.py      # Log CRUD
│   │   ├── utils.py               # Helpers
│   │   │
│   │   ├── workflow/              # LangGraph workflow
│   │   │   └── graph.py           # Workflow definition
│   │   │
│   │   └── agents/                # AI Agents
│   │       ├── parser.py          # Task extraction
│   │       ├── planner.py         # Assignment logic
│   │       ├── monitor.py         # Risk detection
│   │       └── supervisor.py      # Quality control
│   │
│   ├── test_run.py                # Direct test script
│   └── PROJECT_DOCUMENTATION.md   # Detailed documentation
│
├── frontend/                        # Next.js Frontend
│   ├── package.json                # Node dependencies
│   ├── next.config.js             # Next.js config
│   ├── tailwind.config.js         # Tailwind config
│   │
│   └── src/
│       ├── app/
│       │   ├── page.tsx           # Home / Landing
│       │   ├── how-it-works/      # How It Works page
│       │   ├── agents/            # AI Agents page
│       │   ├── dashboard/         # Dashboard page
│       │   ├── try-it/            # Demo page
│       │   ├── layout.tsx         # Root layout
│       │   └── globals.css       # Global styles
│       │
│       └── lib/
│           └── types.ts           # TypeScript types
│
└── README.md                       # This file
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB (local or Docker)
- OpenAI or OpenRouter API key

### 1. Setup Backend

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
echo "OPENAI_API_KEY=your-key-here" > .env
echo "MONGO_URI=mongodb://localhost:27017" >> .env

# Start MongoDB (Docker)
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Run backend
python main.py
```

Backend runs at: http://localhost:8000

### 2. Setup Frontend

```bash
# Navigate to frontend (new terminal)
cd frontend

# Install dependencies
npm install

# Run frontend
npm run dev
```

Frontend runs at: http://localhost:3000

---

## 🤖 AI Agents

### 1. Parser Agent
- **Role**: Extract actionable tasks from raw text
- **Input**: Meeting transcript
- **Output**: Structured tasks with title/description
- **Fallback**: Rule-based parsing

### 2. Planner Agent
- **Role**: Assign ownership, priority, deadlines
- **Input**: Parsed tasks
- **Output**: Tasks with full metadata
- **Fallback**: Default assignments

### 3. Monitor Agent
- **Role**: Detect risks and suggest actions
- **Input**: Tasks with deadlines
- **Output**: Issues and recommendations
- **Fallback**: Rule-based risk detection

### 4. Supervisor Agent
- **Role**: Quality control and replanning decisions
- **Input**: All tasks and logs
- **Output**: `needs_replan` boolean
- **Fallback**: Assume stable

---

## 📡 API Endpoints

### POST /api/process
Process meeting transcript into tasks.

```bash
curl -X POST http://localhost:8000/api/process \
  -H "Content-Type: application/json" \
  -d '{"input": "Team meeting: John will fix login bug, Sarah prepare report"}'
```

### GET /api/tasks
Retrieve all tasks.

### GET /api/logs
Retrieve all decision logs.

### GET /health
Health check.

---

## 🎨 Frontend Pages

| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Landing page with features and CTA |
| How It Works | `/how-it-works` | Pipeline explanation |
| AI Agents | `/agents` | Agent profiles and capabilities |
| Dashboard | `/dashboard` | Real-time stats and logs |
| Try It | `/try-it` | Live demo with actual API |

---

## 🔧 Configuration

### Backend (.env)
```
OPENAI_API_KEY=sk-your-key          # OpenAI or OpenRouter key
MONGO_URI=mongodb://localhost:27017  # MongoDB connection
DATABASE_NAME=et_genai_db           # Database name
HOST=0.0.0.0                        # Server host
PORT=8000                           # Server port
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 📊 Current Status

### ✅ Completed
- [x] LangGraph workflow with 4 agents
- [x] Self-correction loop implementation
- [x] Fallback handling for LLM failures
- [x] Full audit trail logging
- [x] FastAPI backend with MongoDB
- [x] REST API endpoints
- [x] Next.js frontend with 5 pages
- [x] Agent visualization in UI
- [x] OpenRouter API support

### 🔄 In Progress / Planned
- [ ] Add authentication/authorization
- [ ] Implement WebSocket for real-time updates
- [ ] Add task status update endpoints
- [ ] Implement caching for repeated inputs
- [ ] Add more LLM providers (Claude, Gemini)
- [ ] Create mobile app
- [ ] Add export functionality (CSV, PDF)
- [ ] Implement team/user management
- [ ] Add more agent types
- [ ] Implement rate limiting
- [ ] Add analytics dashboard
- [ ] Create admin panel

---

## 🎯 Next Steps

### Immediate (MVP Polish)
1. **Add error boundaries** to frontend
2. **Implement loading states** for better UX
3. **Add input validation** on frontend
4. **Create sample data** for empty states
5. **Add toast notifications** for success/error

### Short Term (Feature Complete)
1. **User authentication** - Add login/signup
2. **Task management** - Update/delete tasks via API
3. **Real-time updates** - WebSocket for live progress
4. **Export features** - CSV, JSON export
5. **Email notifications** - Send task assignments

### Medium Term (Production Ready)
1. **Caching layer** - Redis for repeated queries
2. **Rate limiting** - Protect API from abuse
3. **Monitoring** - Add Prometheus metrics
4. **CI/CD** - GitHub Actions pipeline
5. **Containerization** - Docker compose setup

### Long Term (Scale)
1. **Multi-tenant** - Support multiple organizations
2. **Integrations** - Slack, Jira, Notion, Asana
3. **Analytics** - Usage stats and insights
4. **AI improvements** - Fine-tune models
5. **Mobile app** - React Native or Flutter

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
python test_run.py
```

### Frontend Tests
```bash
cd frontend
npm test
```

### API Tests (curl)
```bash
# Health check
curl http://localhost:8000/health

# Process input
curl -X POST http://localhost:8000/api/process \
  -H "Content-Type: application/json" \
  -d '{"input": "Fix login bug, Deploy v2.0"}'

# Get tasks
curl http://localhost:8000/api/tasks

# Get logs
curl http://localhost:8000/api/logs
```

---

## 📝 Sample Inputs

### Simple Task List
```
Fix login bug, Deploy v2.0, Write documentation
```

### Meeting Transcript
```
Team meeting notes: John will fix the login bug, Sarah needs to prepare the quarterly report for the client, DevOps team to deploy v2.0 next week
```

### Sprint Planning
```
Sprint planning: Alice will handle auth module refactor, Bob to fix performance issues in dashboard, team demo Friday, security audit by end of month
```

---

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Web framework
- **LangGraph** - Agent orchestration
- **LangChain** - LLM integration
- **MongoDB** - Database
- **Pydantic** - Data validation

### Frontend
- **Next.js 14** - React framework
- **React 18** - UI library
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **TypeScript** - Type safety

### Infrastructure
- **OpenAI API** - GPT-4 models
- **OpenRouter** - Alternative LLM provider
- **Docker** - Containerization

---

## 👥 Team

This project was built as a demonstration of multi-agent AI systems with LangGraph orchestration.

---

## 📄 License

MIT License - See LICENSE file for details.

---

## 🙏 Acknowledgments

- [LangGraph](https://github.com/langchain-ai/langgraph) - Agent orchestration
- [OpenAI](https://openai.com) - LLM capabilities
- [FastAPI](https://fastapi.tiangolo.com) - Modern Python web framework
- [Next.js](https://nextjs.org) - React framework
