from fastapi import APIRouter, HTTPException
from models.schemas import (
    ProcessRequest,
    ProcessResponse,
    ErrorResponse,
    GoalEvaluation,
    ExecutionMetadata,
    EvaluationSummarySchema,
    IterationDiffSchema,
)
from services.orchestrator import OrchestratorService

router = APIRouter(prefix="/api", tags=["process"])


@router.post("/process", response_model=ProcessResponse)
async def process(request: ProcessRequest):
    """
    Enhanced endpoint to process meeting transcripts with goal-driven AI pipeline.

    Features:
    - Goal-driven task extraction
    - Self-correction loop
    - Disagreement detection
    - Confidence scoring
    - Task dependencies
    - Full audit trail
    - Execution timeline simulation
    - Strategic evaluation summary
    - Iteration improvement tracking
    """
    try:
        if not request.input or not request.input.strip():
            raise HTTPException(status_code=400, detail="Input cannot be empty")

        # Run orchestrator with optional goal
        result = OrchestratorService.run(
            input_text=request.input,
            goal=request.goal,
            success_criteria=request.success_criteria,
        )

        # Build goal evaluation if present
        goal_eval = None
        if result.get("goal_evaluation"):
            ge = result["goal_evaluation"]
            goal_eval = GoalEvaluation(
                goal=ge.get("goal", ""),
                success_criteria=ge.get("success_criteria", ""),
                achieved=ge.get("achieved", False),
                score=ge.get("score", 0.0),
                gaps=ge.get("gaps", []),
                suggestions=ge.get("suggestions", []),
            )

        # Build evaluation summary if present
        eval_summary = None
        if result.get("evaluation_summary"):
            es = result["evaluation_summary"]
            eval_summary = EvaluationSummarySchema(
                verdict=es.get("verdict", "Unknown"),
                core_issue=es.get("core_issue", ""),
                biggest_risk=es.get("biggest_risk", ""),
                recommendation=es.get("recommendation", ""),
            )

        # Build iteration diff if present
        iter_diff = None
        if result.get("iteration_diff"):
            idiff = result["iteration_diff"]
            iter_diff = IterationDiffSchema(
                before_snapshot=idiff.get("before_snapshot", 0),
                after_snapshot=idiff.get("after_snapshot", 0),
                changes=idiff.get("changes", []),
                improvement_summary=idiff.get("improvement_summary", ""),
                dependency_improvements=idiff.get("dependency_improvements", []),
                owner_improvements=idiff.get("owner_improvements", []),
            )

        # Build execution metadata
        metadata = ExecutionMetadata(
            total_tasks=result["metadata"]["total_tasks"],
            total_logs=result["metadata"]["total_logs"],
            iterations=result["metadata"]["iterations"],
            started_at=result["metadata"]["started_at"],
            ended_at=result["metadata"]["ended_at"],
            goal_provided=result["metadata"]["goal_provided"],
        )

        return ProcessResponse(
            tasks=result["tasks"],
            logs=result["logs"],
            goal_evaluation=goal_eval,
            evaluation_summary=eval_summary,
            iteration_diff=iter_diff,
            execution_timeline=result.get("execution_timeline", []),
            disagreements=result.get("disagreements", []),
            metadata=metadata,
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
