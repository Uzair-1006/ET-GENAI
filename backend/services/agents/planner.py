# services/agents/planner.py

from services.state import GraphState
from services.utils import create_log
from datetime import datetime, timedelta
import json, os

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage

llm = ChatOpenAI(
    model="openai/gpt-4o-mini",
    temperature=0,
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)


def planner_agent(state: GraphState) -> GraphState:

    try:
        tasks_text = [
            {"title": t.title, "description": t.description} for t in state.tasks
        ]

        messages = [
            SystemMessage(
                content="""
You are a planning agent.

For each task:
- Assign priority: low / medium / high
- Estimate urgency (in days)
- Suggest best owner type (dev, manager, analyst)

Return JSON:
{
  "plans": [
    {
      "title": "...",
      "priority": "...",
      "days": number,
      "owner": "..."
    }
  ],
  "reasoning": "how decisions were made"
}
"""
            ),
            HumanMessage(content=json.dumps(tasks_text)),
        ]

        response = llm.invoke(messages)
        data = json.loads(response.content)

        for i, plan in enumerate(data["plans"]):
            task = state.tasks[i]

            task.priority = plan["priority"]
            task.owner = plan["owner"]

            deadline = datetime.utcnow() + timedelta(days=plan["days"])
            task.deadline = deadline.isoformat()

        state.logs.append(
            create_log(
                agent="Planner",
                action="Assigned owners, priorities, deadlines",
                reason=data.get("reasoning", "Planned tasks using LLM + rules"),
            )
        )

    except Exception as e:
        # fallback logic
        for i, task in enumerate(state.tasks):
            task.owner = f"user_{i % 3}"
            task.priority = "medium"
            task.deadline = (datetime.utcnow() + timedelta(days=3)).isoformat()

        state.logs.append(
            create_log(
                agent="Planner",
                action="Fallback planning",
                reason=f"LLM failed → default assignment ({str(e)})",
            )
        )

    return state
