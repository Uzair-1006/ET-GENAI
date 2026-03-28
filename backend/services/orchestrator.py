from typing import Tuple, List, Dict, Any
from models.schemas import Task, Log, TaskCreate, LogCreate, TaskStatus, TaskPriority
from services.task_repository import TaskRepository
from services.log_repository import LogRepository
from services.workflow.graph import build_graph
from services.state import GraphState, Task as GraphTask, Log as GraphLog
from datetime import datetime


class OrchestratorService:
    """
    Orchestrator service that coordinates the LangGraph workflow:
    1. Parser Agent (extract tasks from input)
    2. Planner Agent (assign owner, deadline, priority)
    3. Monitor Agent (detect delays, log decisions)
    4. Supervisor Agent (evaluate if replanning needed)

    Supports iteration loop for self-correction.
    """

    @staticmethod
    def run(input_text: str) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
        """
        Main orchestration entry point using LangGraph.

        Args:
            input_text: Meeting transcript or task description

        Returns:
            Tuple of (tasks, logs) from orchestration process
        """
        try:
            graph = build_graph()

            initial_state = GraphState(
                input_text=input_text,
                tasks=[],
                logs=[],
                iteration=0,
                max_iterations=2,
                needs_replan=False,
            )

            result = graph.invoke(initial_state)

            # LangGraph returns a dict, extract lists from it
            tasks_list = result.get("tasks", [])
            logs_list = result.get("logs", [])

            # Convert Task objects to dicts
            tasks = []
            for t in tasks_list:
                if hasattr(t, "model_dump"):
                    task_dict = t.model_dump()
                elif hasattr(t, "dict"):
                    task_dict = t.dict()
                else:
                    task_dict = t  # Already a dict

                tasks.append(
                    {
                        "id": task_dict.get("id", str(datetime.utcnow().timestamp())),
                        "title": task_dict.get("title", ""),
                        "description": task_dict.get("description", ""),
                        "owner": task_dict.get("owner", "unassigned"),
                        "priority": task_dict.get("priority", "medium"),
                        "deadline": task_dict.get("deadline", ""),
                        "status": task_dict.get("status", "pending"),
                    }
                )

            # Convert Log objects to dicts
            logs = []
            for l in logs_list:
                if hasattr(l, "model_dump"):
                    log_dict = l.model_dump()
                elif hasattr(l, "dict"):
                    log_dict = l.dict()
                else:
                    log_dict = l  # Already a dict

                ts = log_dict.get("timestamp", datetime.utcnow().isoformat())
                if isinstance(ts, datetime):
                    ts = ts.isoformat()

                logs.append(
                    {
                        "agent": log_dict.get("agent", "unknown"),
                        "action": log_dict.get("action", ""),
                        "reason": log_dict.get("reason", ""),
                        "timestamp": ts,
                    }
                )

            return tasks, logs

        except Exception as e:
            import traceback

            traceback.print_exc()
            raise RuntimeError(f"Orchestration failed: {str(e)}")
