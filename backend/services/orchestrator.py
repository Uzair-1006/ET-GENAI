from typing import Tuple, List, Dict, Any, Optional
from services.workflow.graph import build_graph
from services.state import GraphState
from datetime import datetime


class OrchestratorService:
    """
    Enhanced orchestrator with goal-driven workflow:
    1. Parser Agent - Extract tasks with goal alignment
    2. Planner Agent - Assign with dependencies & confidence
    3. Monitor Agent - Detect conflicts & disagreements
    4. Supervisor Agent - Evaluate goals & resolve disputes
    """

    @staticmethod
    def run(
        input_text: str,
        goal: Optional[str] = None,
        success_criteria: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Main orchestration entry point using LangGraph.

        Args:
            input_text: Meeting transcript or task description
            goal: The goal to achieve (e.g., "Ensure project delivery")
            success_criteria: What success looks like

        Returns:
            Enhanced response with tasks, logs, goal evaluation, and metadata
        """
        try:
            graph = build_graph()

            initial_state = GraphState(
                input_text=input_text,
                goal=goal or "",
                success_criteria=success_criteria or "",
                tasks=[],
                logs=[],
                iteration=0,
                max_iterations=2,
                needs_replan=False,
            )

            result = graph.invoke(initial_state)

            # Extract enhanced data
            tasks_list = result.get("tasks", [])
            logs_list = result.get("logs", [])
            goal_evaluation = result.get("goal_evaluation")
            disagreements = result.get("disagreements", [])
            started_at = result.get("started_at", "")
            ended_at = result.get("ended_at", "")
            iteration = result.get("iteration", 0)

            # Convert Task objects to dicts with enhanced fields
            tasks = []
            for t in tasks_list:
                if hasattr(t, "model_dump"):
                    task_dict = t.model_dump()
                elif hasattr(t, "dict"):
                    task_dict = t.dict()
                else:
                    task_dict = t

                tasks.append(
                    {
                        "id": task_dict.get("id", str(datetime.utcnow().timestamp())),
                        "title": task_dict.get("title", ""),
                        "description": task_dict.get("description", ""),
                        "owner": task_dict.get("owner", "unassigned"),
                        "priority": task_dict.get("priority", "medium"),
                        "deadline": task_dict.get("deadline", ""),
                        "status": task_dict.get("status", "pending"),
                        # Enhanced fields
                        "risk_level": task_dict.get("risk_level", "low"),
                        "confidence": task_dict.get("confidence", {}),
                        "dependencies": task_dict.get("dependencies", {}),
                        "dependency_reason": task_dict.get("dependencies", {}).get(
                            "dependency_reason", ""
                        ),
                        "agent_opinions": task_dict.get("agent_opinions", []),
                    }
                )

            # Convert Log objects to dicts with enhanced fields
            # Deduplicate logs by agent + action + iteration + reason
            seen_logs: set = set()
            logs = []
            for l in logs_list:
                if hasattr(l, "model_dump"):
                    log_dict = l.model_dump()
                elif hasattr(l, "dict"):
                    log_dict = l.dict()
                else:
                    log_dict = l

                ts = log_dict.get("timestamp", datetime.utcnow().isoformat())
                if isinstance(ts, datetime):
                    ts = ts.isoformat()

                # Create a summary of the reason (first 50 chars) for dedup
                reason = log_dict.get("reason", "")
                reason_summary = reason[:80] if reason else ""

                # Deduplication key - include reason summary for better dedup
                dedup_key = (
                    log_dict.get("agent"),
                    log_dict.get("action"),
                    log_dict.get("iteration", 0),
                    reason_summary,
                )
                if dedup_key in seen_logs:
                    continue
                seen_logs.add(dedup_key)

                logs.append(
                    {
                        "agent": log_dict.get("agent", "unknown"),
                        "action": log_dict.get("action", ""),
                        "reason": log_dict.get("reason", ""),
                        "timestamp": ts,
                        # Enhanced fields
                        "confidence": log_dict.get("confidence"),
                        "disagreements": log_dict.get("disagreements", []),
                        "iteration": log_dict.get("iteration", 0),
                    }
                )

            # Deduplicate disagreements by task_id and issue content
            seen_disagreements: set = set()
            unique_disagreements = []
            for d in disagreements:
                dedup_key = (d.get("task_id", ""), d.get("issue", "")[:50])
                if dedup_key not in seen_disagreements:
                    seen_disagreements.add(dedup_key)
                    unique_disagreements.append(d)
            disagreements = unique_disagreements[:3]  # Limit to top 3
            goal_eval_response = None
            evaluation_summary_response = None
            iteration_diff_response = None

            if goal_evaluation:
                if hasattr(goal_evaluation, "model_dump"):
                    ge_dict = goal_evaluation.model_dump()
                elif hasattr(goal_evaluation, "dict"):
                    ge_dict = goal_evaluation.dict()
                else:
                    ge_dict = goal_evaluation

                goal_eval_response = {
                    "goal": ge_dict.get("goal", goal or ""),
                    "success_criteria": ge_dict.get(
                        "success_criteria", success_criteria or ""
                    ),
                    "achieved": ge_dict.get("achieved", False),
                    "score": ge_dict.get("score", 0.0),
                    "gaps": ge_dict.get("gaps", []),
                    "suggestions": ge_dict.get("suggestions", []),
                }

                # Extract evaluation summary
                eval_summary = ge_dict.get("evaluation_summary")
                if eval_summary:
                    evaluation_summary_response = {
                        "verdict": eval_summary.get("verdict", "Unknown"),
                        "core_issue": eval_summary.get("core_issue", ""),
                        "biggest_risk": eval_summary.get("biggest_risk", ""),
                        "recommendation": eval_summary.get("recommendation", ""),
                    }

                # Extract iteration diff - ENHANCED with improvement details
                iter_diff = ge_dict.get("iteration_diff")
                if iter_diff:
                    iteration_diff_response = {
                        "before_snapshot": iter_diff.get("before_snapshot", 0),
                        "after_snapshot": iter_diff.get("after_snapshot", 0),
                        "changes": iter_diff.get("changes", []),
                        "improvement_summary": iter_diff.get("improvement_summary", ""),
                        "dependency_improvements": iter_diff.get(
                            "dependency_improvements", []
                        ),
                        "owner_improvements": iter_diff.get("owner_improvements", []),
                    }

            # Extract execution timeline
            execution_timeline = result.get("execution_timeline", [])

            return {
                "tasks": tasks,
                "logs": logs,
                "goal_evaluation": goal_eval_response,
                "evaluation_summary": evaluation_summary_response,
                "iteration_diff": iteration_diff_response,
                "execution_timeline": execution_timeline,
                "disagreements": disagreements,
                "metadata": {
                    "total_tasks": len(tasks),
                    "total_logs": len(logs),
                    "iterations": iteration + 1,
                    "started_at": started_at,
                    "ended_at": ended_at,
                    "goal_provided": bool(goal),
                },
            }

        except Exception as e:
            import traceback

            traceback.print_exc()
            raise RuntimeError(f"Orchestration failed: {str(e)}")
