# services/agents/parser.py

from typing import List
from services.state import (
    GraphState,
    Task,
    TaskDependency,
    TaskConfidence,
    AgentOpinion,
)
from services.utils import create_log
import uuid
import json
import os
import re

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage

load_dotenv()

llm = ChatOpenAI(
    model="openai/gpt-4o-mini",
    temperature=0.3,
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)


def parser_agent(state: GraphState) -> GraphState:
    text = state.input_text
    goal = state.goal
    success_criteria = state.success_criteria

    try:
        # Enhanced prompt with goal alignment
        prompt = f"""
You are a task extraction agent with goal-alignment capabilities.

INPUT TEXT:
{text}

GOAL (if provided):
{goal}

SUCCESS CRITERIA (if provided):
{success_criteria}

Your task:
1. Extract actionable tasks from the input
2. Identify which tasks are CRITICAL for achieving the goal
3. Estimate task complexity (affects confidence)
4. Assign a confidence score for each task extraction

Return ONLY valid JSON (no markdown, no explanation):
{{
  "tasks": [
    {{
      "title": "short action-oriented title",
      "description": "detailed description of what needs to be done",
      "is_critical_for_goal": true/false,
      "complexity": "low/medium/high",  # affects confidence
      "reasoning": "why this task was extracted and its importance to the goal"
    }}
  ],
  "goal_alignment": "how the extracted tasks align with the goal",
  "confidence": 0.0-1.0,  # overall confidence in extraction
  "extraction_notes": "any observations about the input quality"
}}

Focus on extracting actionable, specific tasks. Ignore conversational filler.
"""

        response = llm.invoke([HumanMessage(content=prompt)])
        content = response.content.strip()

        # Safe JSON extraction
        content = content.strip("`")
        if content.startswith("json"):
            content = content[4:].strip()

        json_match = re.search(r"\{.*\}|\[.*\]", content, re.DOTALL)
        if json_match:
            content = json_match.group(0)

        parsed = json.loads(content)

        overall_confidence = parsed.get("confidence", 0.8)
        tasks_data = parsed.get("tasks", [])
        goal_alignment = parsed.get("goal_alignment", "")
        extraction_notes = parsed.get("extraction_notes", "")

        tasks: List[Task] = []

        for item in tasks_data:
            complexity = item.get("complexity", "medium")
            complexity_factor = {"low": 0.95, "medium": 0.8, "high": 0.65}.get(
                complexity, 0.8
            )

            # Calculate confidence based on extraction quality
            task_confidence = TaskConfidence(
                overall=overall_confidence * complexity_factor,
                priority_confidence=overall_confidence * 0.9,
                owner_confidence=0.7,  # Parser doesn't assign owner yet
                deadline_confidence=0.6,  # Parser doesn't assign deadline yet
            )

            tasks.append(
                Task(
                    id=str(uuid.uuid4()),
                    title=item["title"],
                    description=item.get("description", item["title"]),
                    owner="unassigned",
                    priority="medium",
                    deadline="TBD",
                    dependencies=TaskDependency(),
                    confidence=task_confidence,
                    risk_level="low",
                )
            )

        state.tasks = tasks

        # Store extraction metadata in first log
        state.logs.append(
            create_log(
                agent="Parser",
                action="Goal-aligned task extraction",
                reason=f"Extracted {len(tasks)} tasks | Goal alignment: {goal_alignment} | Confidence: {overall_confidence:.0%} | Notes: {extraction_notes}",
                confidence=overall_confidence,
                iteration=state.iteration,
            )
        )

    except Exception as e:
        # Enhanced fallback
        lines = [
            line.strip()
            for line in text.split("\n")
            if line.strip() and len(line.strip()) > 5
        ]

        tasks = []
        for line in lines:
            # Simple confidence for fallback
            confidence = TaskConfidence(
                overall=0.5,  # Lower confidence for rule-based
                priority_confidence=0.5,
                owner_confidence=0.4,
                deadline_confidence=0.3,
            )
            tasks.append(
                Task(
                    id=str(uuid.uuid4()),
                    title=line[:80] if len(line) > 80 else line,
                    description=line,
                    owner="unassigned",
                    priority="medium",
                    deadline="TBD",
                    dependencies=TaskDependency(),
                    confidence=confidence,
                    risk_level="medium",
                )
            )

        state.tasks = tasks

        state.logs.append(
            create_log(
                agent="Parser",
                action="Fallback rule-based parsing",
                reason=f"LLM extraction failed ({str(e)}) → used rule-based fallback. Extracted {len(tasks)} tasks with lower confidence.",
                confidence=0.5,
                iteration=state.iteration,
            )
        )

    return state
