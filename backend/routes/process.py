from fastapi import APIRouter, HTTPException
from models.schemas import ProcessRequest, ProcessResponse, ErrorResponse, Task, Log
from services.orchestrator import OrchestratorService
from datetime import datetime

router = APIRouter(prefix="/api", tags=["process"])


@router.post("/process", response_model=ProcessResponse)
async def process(request: ProcessRequest):
    """
    Main endpoint to process meeting transcripts and generate tasks.

    - Receives input (meeting transcript or task description)
    - Calls LangGraph orchestrator (parser → planner → monitor → supervisor)
    - Supports self-correction loop with replanning
    - Returns structured tasks with owners, priorities, deadlines
    """
    try:
        if not request.input or not request.input.strip():
            raise HTTPException(status_code=400, detail="Input cannot be empty")

        tasks_data, logs_data = OrchestratorService.run(request.input)

        tasks = []
        for t in tasks_data:
            tasks.append(
                Task(
                    _id=t["id"],
                    title=t["title"],
                    owner=t["owner"],
                    deadline=t["deadline"],
                    status=t["status"],
                    priority=t["priority"],
                    created_at=datetime.utcnow(),
                )
            )

        logs = []
        for l in logs_data:
            ts = l["timestamp"]
            if isinstance(ts, str):
                ts = datetime.fromisoformat(ts)
            reason = l["reason"]
            if len(reason) > 1000:
                reason = reason[:997] + "..."
            logs.append(
                Log(
                    _id="placeholder",
                    agent=l["agent"],
                    action=l["action"],
                    reason=reason,
                    timestamp=ts,
                )
            )

        return ProcessResponse(tasks=tasks, logs=logs)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
