# services/workflow/graph.py

from langgraph.graph import StateGraph, END

from services.agents.parser import parser_agent
from services.agents.planner import planner_agent
from services.agents.monitor import monitor_agent
from services.agents.supervisor import supervisor_agent, finalize_execution

from services.state import GraphState


def should_replan(state: GraphState):
    """Decide whether to replan based on supervisor's evaluation"""
    # iteration 0 = first pass, iteration 1 = second pass (max)
    # Only replan if we haven't reached max_iterations
    if state.needs_replan and state.iteration < state.max_iterations - 1:
        return "replan"
    return "end"


def increment_iteration(state: GraphState):
    """Increment iteration counter and log progress"""
    return {"iteration": state.iteration + 1}


def save_snapshot(state: GraphState) -> GraphState:
    """Save current tasks state for iteration comparison"""
    snapshot = {
        "iteration": state.iteration,
        "tasks": [
            {
                "title": t.title,
                "owner": t.owner,
                "priority": t.priority,
                "dependencies": list(t.dependencies.depends_on),
                "confidence": t.confidence.overall,
            }
            for t in state.tasks
        ],
    }
    state.iteration_snapshots.append(snapshot)
    return state


def start_execution(state: GraphState):
    """Initialize execution metadata"""
    from datetime import datetime

    return {"started_at": datetime.utcnow().isoformat()}


def build_graph():
    builder = StateGraph(GraphState)

    # Core workflow nodes
    builder.add_node("start", start_execution)
    builder.add_node("parser", parser_agent)
    builder.add_node("planner", planner_agent)
    builder.add_node("monitor", monitor_agent)
    builder.add_node("supervisor", supervisor_agent)
    builder.add_node("increment", increment_iteration)
    builder.add_node("snapshot", save_snapshot)
    builder.add_node("finalize", finalize_execution)

    # Entry point
    builder.set_entry_point("start")

    # Core pipeline
    builder.add_edge("start", "parser")
    builder.add_edge("parser", "planner")
    builder.add_edge("planner", "monitor")
    builder.add_edge("monitor", "supervisor")

    # Self-correction loop
    builder.add_conditional_edges(
        "supervisor",
        should_replan,
        {
            "replan": "snapshot",  # Save snapshot before replanning
            "end": "finalize",
        },
    )

    # Loop: snapshot → increment → planner
    builder.add_edge("snapshot", "increment")
    builder.add_edge("increment", "planner")

    # Finalize completes the workflow
    builder.add_edge("finalize", END)

    return builder.compile()
