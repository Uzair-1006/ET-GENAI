# services/agents/supervisor.py

from services.state import GraphState
from services.utils import create_log
import json, os

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage

llm = ChatOpenAI(
    model="openai/gpt-4o-mini",
    temperature=0,
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)


def supervisor_agent(state: GraphState) -> GraphState:

    try:
        messages = [
            SystemMessage(
                content="""
You are a supervisor agent.

Your job:
- Evaluate if the workflow is good enough
- Decide if replanning is required

Return JSON:
{
  "needs_replan": true/false,
  "reason": "..."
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
                        "logs": [
                            l.model_dump() if hasattr(l, "model_dump") else l.dict()
                            for l in state.logs
                        ],
                        "iteration": state.iteration,
                    }
                )
            ),
        ]

        response = llm.invoke(messages)
        data = json.loads(response.content)

        state.needs_replan = data["needs_replan"]

        state.logs.append(
            create_log(
                agent="Supervisor",
                action="Evaluated workflow",
                reason=data.get("reason", "Checked system quality"),
            )
        )

    except Exception as e:
        state.needs_replan = False

        state.logs.append(
            create_log(
                agent="Supervisor",
                action="Fallback evaluation",
                reason=f"LLM failed → assuming stable ({str(e)})",
            )
        )

    return state
