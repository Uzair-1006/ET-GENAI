# services/orchestrator/graph.py

from langgraph.graph import StateGraph, END

from services.agents.parser import parser_agent
from services.agents.planner import planner_agent
from services.agents.monitor import monitor_agent
from services.agents.supervisor import supervisor_agent

from services.state import GraphState


def should_replan(state: GraphState):
    if state.needs_replan and state.iteration < state.max_iterations:
        return "replan"
    return "end"


def increment_iteration(state: GraphState):
    return {"iteration": state.iteration + 1}


def build_graph():
    builder = StateGraph(GraphState)

    builder.add_node("parser", parser_agent)
    builder.add_node("planner", planner_agent)
    builder.add_node("monitor", monitor_agent)
    builder.add_node("supervisor", supervisor_agent)
    builder.add_node("increment", increment_iteration)

    builder.set_entry_point("parser")

    builder.add_edge("parser", "planner")
    builder.add_edge("planner", "monitor")
    builder.add_edge("monitor", "supervisor")

    # 🔥 Conditional loop
    builder.add_conditional_edges(
        "supervisor", should_replan, {"replan": "increment", "end": END}
    )

    builder.add_edge("increment", "planner")

    return builder.compile()
