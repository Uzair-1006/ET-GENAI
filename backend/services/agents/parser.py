# services/agents/parser.py

from typing import List
from services.state import GraphState, Task
from services.utils import create_log
import uuid
import json
import os

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage

load_dotenv()

llm = ChatOpenAI(
    model="openai/gpt-4o-mini",
    temperature=0,
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)


def parser_agent(state: GraphState) -> GraphState:
    text = state.input_text

    try:
        prompt = f"""
        You are a task extraction agent.

        Extract actionable tasks from the input.

        Return ONLY a JSON array.
        Do NOT include explanations.
        Do NOT include markdown.

        Format:
        [
          {{
            "title": "short title",
            "description": "detailed description"
          }}
        ]

        Text:
        {text}
        """

        response = llm.invoke([HumanMessage(content=prompt)])

        content = response.content.strip()

        content = content.strip("`")
        if content.startswith("json"):
            content = content[4:].strip()

        import re

        json_match = re.search(r"\[.*\]|\{.*\}", content, re.DOTALL)
        if json_match:
            content = json_match.group(0)

        parsed = json.loads(content)

        tasks: List[Task] = []

        for item in parsed:
            tasks.append(
                Task(
                    id=str(uuid.uuid4()),
                    title=item["title"],
                    description=item["description"],
                    owner="unassigned",
                    priority="medium",
                    deadline="TBD",
                )
            )

        state.tasks = tasks

        state.logs.append(
            create_log(
                agent="Parser",
                action="LLM task extraction",
                reason=f"LLM extracted {len(tasks)} structured tasks",
            )
        )

    except Exception as e:
        # 🔁 FALLBACK
        lines = [line.strip() for line in text.split("\n") if line.strip()]

        tasks = []
        for line in lines:
            tasks.append(
                Task(
                    id=str(uuid.uuid4()),
                    title=line[:50],
                    description=line,
                    owner="unassigned",
                    priority="medium",
                    deadline="TBD",
                )
            )

        state.tasks = tasks

        state.logs.append(
            create_log(
                agent="Parser",
                action="Fallback parsing",
                reason=f"LLM failed → used rule-based parsing ({str(e)})",
            )
        )

    return state
