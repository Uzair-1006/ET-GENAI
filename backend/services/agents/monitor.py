# services/agents/monitor.py

from services.state import GraphState
from services.utils import create_log
from datetime import datetime
import json, os

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage

llm = ChatOpenAI(
    model="openai/gpt-4o-mini",
    temperature=0,
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)


def monitor_agent(state: GraphState) -> GraphState:

    now = datetime.utcnow()
    risks = []

    for t in state.tasks:
        deadline = datetime.fromisoformat(t.deadline)

        if deadline < now:
            risks.append(f"{t.title} is overdue")
        elif (deadline - now).days <= 1:
            risks.append(f"{t.title} is at risk")

    try:
        messages = [
            SystemMessage(
                content="""
You are a monitoring agent.

Analyze task risks and suggest actions.

Return JSON:
{
  "issues": ["..."],
  "suggestions": ["..."],
  "reasoning": "..."
}
"""
            ),
            HumanMessage(
                content=json.dumps(
                    {
                        "tasks": [
                            t.model_dump() if hasattr(t, "model_dump") else t.dict()
                            for t in state.tasks
                        ],
                        "detected_risks": risks,
                    }
                )
            ),
        ]

        response = llm.invoke(messages)
        data = json.loads(response.content)

        reason = data.get("reasoning", "")
        issues = data.get("issues", [])
        suggestions = data.get("suggestions", [])

        combined_reason = (
            f"Issues: {issues} | Suggestions: {suggestions} | Reason: {reason}"
        )

        state.logs.append(
            create_log(
                agent="Monitor",
                action="Analyzed risks & suggested actions",
                reason=combined_reason,
            )
        )

    except Exception as e:
        fallback_reason = "No major issues" if not risks else "; ".join(risks)

        state.logs.append(
            create_log(
                agent="Monitor",
                action="Rule-based monitoring",
                reason=f"{fallback_reason} (LLM failed: {str(e)})",
            )
        )

    return state
