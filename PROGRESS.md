# TaskFlow AI - Hackathon Project

## Goal
Building **TaskFlow AI** - a multi-agent LangGraph hackathon demo that transforms meeting transcripts into structured tasks. The system uses 4 agents (Parser, Planner, Monitor, Supervisor) with self-correction capabilities, goal-driven evaluation, and confidence scoring.

## Features Implemented

### Backend (LangGraph Multi-Agent Pipeline)
- **Parser Agent**: Extracts tasks with goal alignment
- **Planner Agent**: Assigns owners, priorities, deadlines, and dependencies
- **Monitor Agent**: Detects risks and disagreements
- **Supervisor Agent**: Evaluates goals and triggers self-correction

### Key Features
1. **Goal-Driven System**: `goal` and `success_criteria` fields
2. **Self-Correction Loop**: 2 iterations (iteration 1 -> bad, iteration 2 -> improved)
3. **Disagreement Detection**: Limited to top 3 with deduplication
4. **Confidence Scoring**: Per-task confidence with reasoning
5. **Task Dependencies**: `depends_on`, `blocked_by` with causal reasoning
6. **Iteration Snapshots**: Track changes between iterations
7. **Evaluation Summary**: Strategic verdict, core issue, biggest risk, recommendation
8. **Execution Timeline**: Day-by-day simulation with blocked/ready/in_progress states

### Frontend (Next.js)
- Real-time agent thinking visualization
- Task cards with confidence, dependencies, risk levels
- Decision trail logs
- Evaluation tab with strategic summary, self-correction results, and execution timeline

## Running the Project

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## API Endpoint
POST `/api/process`
```json
{
  "input": "John will fix login bug, Sarah needs to prepare report",
  "goal": "Ensure project delivery on schedule",
  "success_criteria": "All tasks assigned, risks mitigated"
}
```

## Known Issues
- LLM calls require OpenAI API key (falls back to metric-based evaluation if unavailable)
- Some dependency assignments may be inconsistent in fallback mode

## Next Steps (If More Time)
- Fix dependency assignment in Planner fallback
- Add more sophisticated timeline simulation
- Enhance disagreement detection
- Add persistent storage
