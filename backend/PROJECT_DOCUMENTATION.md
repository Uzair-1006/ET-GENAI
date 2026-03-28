# ET GenAI Multi-Agent Backend

## Project Overview

A production-ready multi-agent system that transforms meeting transcripts into structured task lists using LangGraph orchestration with self-correction capabilities.

### Key Capabilities
- **Task Extraction**: Parse natural language input into actionable tasks
- **Smart Planning**: Assign owners, priorities, and deadlines using LLM + rules
- **Risk Detection**: Identify overdue or at-risk tasks
- **Self-Correction Loop**: Iteratively improve plans based on supervisor evaluation

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      FastAPI Backend                          │
│              POST /api/process → LangGraph Workflow          │
└──────────────────────────────────────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                    ▼
    ┌──────────┐        ┌──────────┐         ┌──────────┐
    │  Parser  │   ──▶  │  Planner │   ──▶   │  Monitor │
    │  Agent   │        │  Agent   │         │  Agent   │
    └──────────┘        └──────────┘         └────┬─────┘
                                                │
                              ┌─────────────────┘
                              ▼
                         ┌──────────┐
                         │Supervisor│
                         │  Agent   │
                         └────┬─────┘
                              │
              ┌───────────────┴───────────────┐
              │ needs_replan?                 │
              ▼                               ▼
         ┌─────────┐                    ┌─────────┐
         │Increment│                    │   END   │
         └────┬────┘                    └─────────┘
              │                              ▲
              └──────────────────────────────┘
                     (loop back to Planner)
```

---

## Agent Responsibilities

### 1. Parser Agent
- **Role**: Extract actionable tasks from raw text
- **Input**: Meeting transcript or task description
- **Output**: Structured task objects with title and description
- **Fallback**: Rule-based line-by-line parsing if LLM fails

### 2. Planner Agent  
- **Role**: Assign ownership, priority, and deadlines
- **Input**: Parsed tasks from Parser
- **Output**: Tasks with owner, priority (low/medium/high), deadline
- **Fallback**: Default "medium" priority, 3-day deadline if LLM fails

### 3. Monitor Agent
- **Role**: Detect risks and suggest actions
- **Input**: Tasks with deadlines
- **Output**: Issues identified, suggestions for remediation
- **Fallback**: Rule-based overdue detection if LLM fails

### 4. Supervisor Agent
- **Role**: Evaluate workflow quality, decide if replanning needed
- **Input**: Current tasks, logs from all agents, iteration count
- **Output**: Boolean `needs_replan` decision
- **Fallback**: Assumes stable (no replan) on LLM failure

---

## How the Iteration Loop Works

1. **Entry**: User submits text via `/api/process`
2. **Parse → Plan → Monitor → Supervise**
3. **Supervisor Decision**:
   - If `needs_replan=True` AND `iteration < max_iterations`:
     - Increment iteration counter
     - Loop back to Planner (fresh plan attempt)
   - If `needs_replan=False` OR `iteration >= max_iterations`:
     - Exit loop and return results
4. **Max Iterations**: Prevents infinite loops (default: 2)

---

## How to Run

### 1. Install Dependencies

**Linux/Mac:**
```bash
cd backend
pip install -r requirements.txt
```

**Windows (CMD/PowerShell):**
```powershell
cd backend
pip install -r requirements.txt
```

### 2. Setup Environment

**Linux/Mac:**
```bash
# Create .env file
cat > .env << 'EOF'
OPENAI_API_KEY=sk-your-api-key-here
MONGO_URI=mongodb://localhost:27017
DATABASE_NAME=et_genai_db
EOF
```

**Windows:**
Create a file named `.env` in the `backend/` folder with this content:
```
OPENAI_API_KEY=sk-your-api-key-here
MONGO_URI=mongodb://localhost:27017
DATABASE_NAME=et_genai_db
```

### 3. Start MongoDB

**Linux/Mac:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Windows (PowerShell/CMD):**
```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Windows (without Docker):**
If MongoDB is installed locally, ensure the MongoDB service is running:
```powershell
Get-Service *Mongo*
```

Or use MongoDB Compass to verify the connection.

### 4. Run Backend

**Linux/Mac:**
```bash
python main.py
# Server starts at http://localhost:8000
```

**Windows (CMD):**
```cmd
cd backend
python main.py
```

**Windows (PowerShell):**
```powershell
cd backend
py main.py
```

**Windows (with Python explicitly):**
```powershell
cd backend
python.exe main.py
```

### 5. Access API Docs
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 6. Test Commands

**Linux/Mac:**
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

**Windows (CMD/PowerShell):**
```powershell
# Health check
curl http://localhost:8000/health

# Process input
curl -X POST http://localhost:8000/api/process -H "Content-Type: application/json" -d "{\""input\"": \""Fix login bug, Deploy v2.0\""}"

# Get tasks
curl http://localhost:8000/api/tasks

# Get logs
curl http://localhost:8000/api/logs
```

### Troubleshooting (Windows)

**Python not found:**
```powershell
py -3 main.py
# or
python3 main.py
```

**MongoDB connection error:**
1. Check if MongoDB is running: `docker ps`
2. Verify MONGO_URI in .env file
3. Check Windows Firewall settings

**API Key Error (401):**
- Ensure `OPENAI_API_KEY` is set correctly in `.env`
- For OpenRouter keys, the system auto-configures the endpoint
- Verify key is active at OpenAI or OpenRouter dashboard

**"Module not found" errors:**
```powershell
pip install -r requirements.txt
```

**Server won't start:**
1. Check port 8000 is not in use: `netstat -ano | findstr 8000`
2. Change port in `.env` if needed

---

## API Endpoints

### POST /api/process
Process meeting transcript into tasks.

**Request:**
```json
{
  "input": "Team meeting: John will fix the login bug, Sarah to prepare Q1 report, DevOps deployment next week"
}
```

**Response:**
```json
{
  "tasks": [
    {
      "title": "Fix login bug",
      "owner": "dev",
      "priority": "high",
      "deadline": "2026-03-30T10:00:00",
      "status": "pending"
    }
  ],
  "logs": [
    {
      "agent": "Parser",
      "action": "LLM task extraction",
      "reason": "LLM extracted 3 structured tasks",
      "timestamp": "2026-03-28T10:00:00"
    },
    {
      "agent": "Planner",
      "action": "Assigned owners, priorities, deadlines",
      "reason": "Reasoning for assignments...",
      "timestamp": "2026-03-28T10:00:01"
    }
  ]
}
```

### GET /api/tasks
Retrieve all tasks.

### GET /api/logs
Retrieve all decision logs (sorted by newest first).

### GET /health
Health check endpoint.

---

## Testing Guide

### Sample Inputs

**Test 1: Simple task list**
```bash
curl -X POST http://localhost:8000/api/process \
  -H "Content-Type: application/json" \
  -d '{"input": "Fix login bug, Deploy v2.0, Write documentation"}'
```
**Expected:** 3 tasks with owners assigned

**Test 2: Meeting transcript**
```bash
curl -X POST http://localhost:8000/api/process \
  -H "Content-Type: application/json" \
  -d '{"input": "Sprint planning: Alice will handle auth module refactor, Bob to fix performance issues in dashboard, team demo Friday"}'
```
**Expected:** Tasks extracted with appropriate owners and deadlines

**Test 3: Mixed content**
```bash
curl -X POST http://localhost:8000/api/process \
  -H "Content-Type: application/json" \
  -d '{"input": "Random chatter here\nAction item: Security audit by next week\nMore noise"}'
```
**Expected:** Only meaningful task extracted

### Edge Cases

| Test | Input | Expected |
|------|-------|----------|
| Empty | `{"input": ""}` | HTTP 400 error |
| No tasks | `{"input": "hello world"}` | Empty task list |
| Very long | 10000 chars | Timeout or process |
| Non-English | `{"input": "修复登录问题"}` | Handle gracefully |

### Verify Agents Working

```bash
# Check logs for agent activity
curl http://localhost:8000/api/logs | jq '.[] | .agent'

# Should see: Parser, Planner, Monitor, Supervisor
```

---

## Hackathon Demo Script

### Opening (30 seconds)
> "Most teams struggle to convert meeting notes into actionable tasks. We built an AI pipeline that does this automatically - with full observability and self-correction."

### Architecture (30 seconds)
> "Four specialized agents work in sequence: Parser extracts tasks, Planner assigns owners and deadlines, Monitor detects risks, Supervisor decides if we need to iterate. The loop continues until we're satisfied or hit max iterations."

### Live Demo (60 seconds)
1. Open Swagger UI in browser
2. POST a meeting transcript
3. Show resulting tasks with all fields
4. Show logs endpoint for reasoning chain

### Key Selling Points
1. **Self-Correction**: Unique - compares to simple LLM apps
2. **Full Audit Trail**: Every decision logged with reasoning
3. **Production-Ready**: Fallback handling ensures no crashes
4. **Extensible**: Easy to add more agents

### Closing (15 seconds)
> "Questions? Let's see it in action."

---

## Project Structure

```
backend/
├── main.py                    # FastAPI entry point
├── config.py                  # Settings (Pydantic)
├── requirements.txt           # Dependencies
├── .env                       # Environment variables
│
├── models/
│   ├── schemas.py            # Request/response models
│   └── database.py           # MongoDB connection
│
├── services/
│   ├── orchestrator.py       # LangGraph orchestration service
│   ├── state.py              # GraphState definition
│   ├── task_repository.py    # Task CRUD
│   ├── log_repository.py     # Log CRUD
│   ├── utils.py              # Helper functions
│   │
│   ├── workflow/
│   │   └── graph.py          # LangGraph workflow definition
│   │
│   └── agents/
│       ├── parser.py         # Parser agent (LLM task extraction)
│       ├── planner.py        # Planner agent (assignments)
│       ├── monitor.py        # Monitor agent (risk detection)
│       └── supervisor.py     # Supervisor agent (replan decision)
│
└── routes/
    ├── process.py            # POST /api/process
    ├── tasks.py              # GET /api/tasks
    └── logs.py               # GET /api/logs
```

---

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `OPENAI_API_KEY` | required | OpenAI or OpenRouter API key |
| `MONGO_URI` | `mongodb://localhost:27017` | MongoDB connection |
| `DATABASE_NAME` | `et_genai_db` | Database name |
| `HOST` | `0.0.0.0` | Server host |
| `PORT` | `8000` | Server port |

### API Key Configuration

The system supports both **OpenAI** and **OpenRouter** API keys.

**For OpenAI:**
```
OPENAI_API_KEY=sk-proj-...
```

**For OpenRouter:**
```
OPENAI_API_KEY=sk-or-v1-...
```
The system automatically routes requests to OpenRouter's endpoint.

---

## Frontend Setup

A modern Next.js frontend is available in the `frontend/` directory.

### 1. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 2. Start Backend (in another terminal)
```bash
cd backend
python main.py
```

### 3. Start Frontend
```bash
cd frontend
npm run dev
```

### 4. Open Browser
Navigate to: http://localhost:3000

### Frontend Features
- **Real-time Agent Visualization** - Watch agents work through the pipeline
- **Beautiful Task Cards** - Priority, owner, deadline at a glance
- **Decision Trail** - Full audit log of agent reasoning
- **Dark Mode UI** - Modern glass-morphism design
- **Smooth Animations** - Polished user experience

### Troubleshooting Frontend

**CORS Error:**
- Ensure backend is running on port 8000
- Check CORS_ORIGINS in backend config includes http://localhost:3000

**API Connection Error:**
- Verify backend is running: http://localhost:8000/health
- Check NEXT_PUBLIC_API_URL if custom backend URL needed
