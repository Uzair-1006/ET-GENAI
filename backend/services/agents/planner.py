# services/agents/planner.py

from services.state import (
    GraphState,
    Task,
    TaskDependency,
    TaskConfidence,
    AgentOpinion,
)
from services.utils import create_log
from datetime import datetime, timedelta
import json
import os
import re

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage

llm = ChatOpenAI(
    model="openai/gpt-4o-mini",
    temperature=0.2,
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)


def planner_agent(state: GraphState) -> GraphState:
    goal = state.goal
    success_criteria = state.success_criteria
    memory_patterns = state.memory.successful_patterns if state.memory else []
    original_input = state.input_text

    try:
        tasks_text = [
            {
                "index": i,
                "title": t.title,
                "description": t.description,
                "current_priority": t.priority,
                "confidence": t.confidence.overall,
            }
            for i, t in enumerate(state.tasks)
        ]

        # Enhanced prompt with STRICT dependency rules
        messages = [
            SystemMessage(
                content=f"""
You are a planning agent with advanced assignment capabilities.

GOAL: {goal or "Extract and plan tasks effectively"}
SUCCESS CRITERIA: {success_criteria or "Tasks are properly assigned and prioritized"}

ORIGINAL INPUT (contains person names mentioned):
{original_input}

MEMORY (past successful patterns):
{", ".join(memory_patterns) if memory_patterns else "No previous patterns available"}

STRICT RULES - FOLLOW CAREFULLY:
1. Assign priority: low / medium / high / critical
2. Estimate urgency (days until deadline)
3. Extract person name from input (e.g., "John will fix bug" → owner is "John")
4. DEPENDENCY RULES (CRITICAL):
   - Test, testing, QA → MUST depend on implementation tasks
   - Deploy, deployment → MUST depend on test tasks
   - Review, audit → MUST depend on implementation tasks
   - For each dependency, explain WHY in 1 line
   - NEVER write empty depends_on unless truly independent
5. Assign confidence to your decisions

Return JSON:
{{
  "plans": [
    {{
      "index": 0,
      "priority": "...",
      "days": number,
      "owner": "EXACT name from input",
      "depends_on": [0, 2],
      "dependency_reason": "REQUIRED: Why this task depends on listed tasks (e.g., 'Testing requires completed API endpoints')",
      "confidence": 0.0-1.0,
      "reasoning": "why these decisions were made"
    }}
  ],
  "dependency_graph": "description of how tasks relate",
  "critical_path": [0, 1],
  "planning_confidence": 0.0-1.0
}}

EXAMPLE OUTPUT:
{{
  "plans": [
    {{
      "index": 0,
      "title": "Update API documentation",
      "depends_on": [],
      "dependency_reason": "Independent task - no blockers"
    }},
    {{
      "index": 1,
      "title": "Test mobile app",
      "depends_on": [0],
      "dependency_reason": "Testing requires finalized API documentation"
    }}
  ]
}}
"""
            ),
            HumanMessage(content=json.dumps({"tasks": tasks_text})),
        ]

        response = llm.invoke(messages)
        content = response.content.strip()

        # Safe JSON extraction
        content = content.strip("`")
        if content.startswith("json"):
            content = content[4:].strip()

        json_match = re.search(r"\{.*\}", content, re.DOTALL)
        if json_match:
            content = json_match.group(0)

        data = json.loads(content)

        plans = data.get("plans", [])
        planning_confidence = data.get("planning_confidence", 0.8)
        critical_path = data.get("critical_path", [])

        for plan in plans:
            task_index = plan.get("index", 0)
            depends_on = plan.get("depends_on", [])
            blocks = plan.get("blocks", [])

            # Convert dependency indices to actual task IDs
            resolved_deps = []
            for dep in depends_on:
                if isinstance(dep, int) and dep < len(state.tasks):
                    # It's an index, convert to task ID
                    resolved_deps.append(state.tasks[dep].id)
                elif isinstance(dep, str):
                    # It's already a string (ID), check if it matches a task
                    matched = any(
                        t.id == dep or t.title.lower() in dep.lower()
                        for t in state.tasks
                    )
                    if matched:
                        resolved_deps.append(dep)
                    else:
                        # Try to find by title
                        for t in state.tasks:
                            if (
                                dep.lower() in t.title.lower()
                                or t.title.lower() in dep.lower()
                            ):
                                resolved_deps.append(t.id)
                                break

            # Match by index (more reliable than ID)
            if task_index < len(state.tasks):
                task = state.tasks[task_index]
                task.priority = plan["priority"]
                task.owner = plan["owner"]

                deadline = datetime.utcnow() + timedelta(days=plan["days"])
                task.deadline = deadline.isoformat()

                # Update dependencies with causal reasoning
                dep_reason = plan.get("dependency_reason", "")
                task.dependencies = TaskDependency(
                    depends_on=resolved_deps,
                    blocked_by=blocks,
                    dependency_reason=dep_reason,
                )

                # Update confidence with reasoning
                plan_conf = plan.get("confidence", 0.8)
                task.confidence.owner_confidence = plan_conf
                task.confidence.priority_confidence = plan_conf
                task.confidence.deadline_confidence = plan_conf

                # Add confidence reasoning
                reasoning_parts = []

                # Owner reasoning
                owner = plan.get("owner", "unknown")
                if owner and owner != "team_member":
                    reasoning_parts.append(f"Owner: '{owner}' extracted from input")
                else:
                    reasoning_parts.append(f"Owner: team assigned based on task type")

                # Priority reasoning
                priority = plan.get("priority", "medium")
                reasoning_parts.append(
                    f"Priority: {priority} (based on task urgency signals)"
                )

                # Dependency reasoning WITH CAUSAL EXPLANATION
                deps = plan.get("depends_on", [])
                dep_reason = plan.get("dependency_reason", "")
                if deps:
                    reasoning_parts.append(f"Depends on {len(deps)} task(s)")
                    if dep_reason:
                        reasoning_parts.append(f"Reason: {dep_reason}")
                else:
                    reasoning_parts.append("Dependencies: none (independent)")
                if deps:
                    reasoning_parts.append(
                        f"Dependencies: {len(deps)} blocker(s) identified"
                    )
                else:
                    # Check if task is a dependent type (will be enhanced)
                    if any(
                        kw in task.title.lower()
                        for kw in ["test", "deploy", "review", "audit"]
                    ):
                        reasoning_parts.append(
                            f"Dependencies: will be inferred (dependent task)"
                        )
                    else:
                        reasoning_parts.append(f"Dependencies: none (independent task)")

                task.confidence.reasoning = " | ".join(reasoning_parts)

                # Record agent opinion
                task.agent_opinions.append(
                    AgentOpinion(
                        agent="Planner",
                        opinion_type="priority",
                        suggested_value=plan["priority"],
                        confidence=plan_conf,
                        reason=plan.get("reasoning", ""),
                    )
                )

                # Mark risk level based on critical path
                if task_index in critical_path:
                    task.risk_level = "high"

        # SMARTER DEPENDENCY LOGIC: Tasks that need dependencies
        # - test, testing → should depend on implementation
        # - deploy, deployment → should depend on test
        # - review, audit → should depend on implementation
        # - prepare → should depend on design/implementation

        dependent_task_keywords = [
            "test",
            "deploy",
            "review",
            "audit",
            "prepare",
            "demo",
            "document",
        ]
        implementation_keywords = [
            "implement",
            "build",
            "create",
            "develop",
            "fix",
            "update",
            "design",
            "refactor",
            "code",
        ]

        for i, task in enumerate(state.tasks):
            title_lower = task.title.lower()
            is_dependent_task = any(kw in title_lower for kw in dependent_task_keywords)

            # Find implementation tasks (previous tasks that are implementation-focused)
            implementation_tasks = []
            for j in range(i):
                prev_title = state.tasks[j].title.lower()
                if any(impl_kw in prev_title for impl_kw in implementation_keywords):
                    implementation_tasks.append(state.tasks[j].id)

            # If this is a dependent task and has no dependencies yet, add them with reasoning
            if (
                is_dependent_task
                and not task.dependencies.depends_on
                and implementation_tasks
            ):
                dep_task_names = [
                    state.tasks[j].title
                    for j, tid in enumerate(implementation_tasks[:2])
                    if j < len(state.tasks)
                ]
                task.dependencies.depends_on = implementation_tasks[:2]
                task.dependencies.dependency_reason = (
                    f"Requires completion of: {', '.join(dep_task_names[:2])}"
                )

        # Calculate overall planning confidence
        avg_confidence = (
            sum(p.get("confidence", 0.8) for p in plans) / len(plans) if plans else 0.5
        )

        state.logs.append(
            create_log(
                agent="Planner",
                action="Advanced task planning with owner extraction",
                reason=f"Planned {len(plans)} tasks | Confidence: {planning_confidence:.0%}",
                confidence=avg_confidence,
                iteration=state.iteration,
            )
        )

    except Exception as e:
        # Enhanced fallback - try to extract names from input
        print(f"Planner LLM failed: {e}")

        # Try to extract names from original input - improved patterns
        name_patterns = [
            r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:will|to|needs?\s+to|should|must|is\s+going\s+to)",  # "Alice will..." or "Alice Smith will..."
            r"(?:by|from)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)",  # "...by Alice" or "...from Alice"
            r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:handles?|responsible|takes)",  # "Alice handles..."
        ]

        names_found = []
        for pattern in name_patterns:
            matches = re.findall(pattern, original_input)
            names_found.extend(matches)

        # Remove duplicates while preserving order
        seen = set()
        unique_names = []
        for name in names_found:
            if name.lower() not in seen:
                seen.add(name.lower())
                unique_names.append(name)
        names_found = unique_names

        # SMARTER DEPENDENCY LOGIC for fallback
        dependent_task_keywords = [
            "test",
            "deploy",
            "review",
            "audit",
            "prepare",
            "demo",
            "document",
        ]
        implementation_keywords = [
            "implement",
            "build",
            "create",
            "develop",
            "fix",
            "update",
            "design",
            "refactor",
            "code",
        ]

        for i, task in enumerate(state.tasks):
            if i < len(names_found):
                task.owner = names_found[i]
            else:
                task.owner = f"team_member_{(i % 3) + 1}"
            task.priority = "medium"
            task.deadline = (datetime.utcnow() + timedelta(days=3)).isoformat()
            task.confidence.owner_confidence = 0.7
            task.confidence.priority_confidence = 0.7

            title_lower = task.title.lower()
            is_dependent_task = any(kw in title_lower for kw in dependent_task_keywords)

            # Find implementation tasks
            implementation_tasks = []
            for j in range(i):
                prev_title = state.tasks[j].title.lower()
                if any(impl_kw in prev_title for impl_kw in implementation_keywords):
                    implementation_tasks.append(state.tasks[j].id)

            # Assign dependencies with causal reasoning
            if is_dependent_task and implementation_tasks:
                dep_task_names = [
                    state.tasks[j].title for j, _ in enumerate(implementation_tasks[:2])
                ]
                task.dependencies = TaskDependency(
                    depends_on=implementation_tasks[:2],
                    blocked_by=[],
                    dependency_reason=f"Requires completion of: {', '.join(dep_task_names)}",
                )
            else:
                task.dependencies = TaskDependency(
                    depends_on=[],
                    blocked_by=[],
                    dependency_reason="Independent task - no blockers",
                )

            owner_reason = (
                f"'{task.owner}' from input"
                if i < len(names_found)
                else f"{task.owner} assigned by default"
            )
            task.confidence.reasoning = f"Dependencies: {len(task.dependencies.depends_on)} inferred | Owner: {owner_reason}"

        state.logs.append(
            create_log(
                agent="Planner",
                action="Task planning with dependency analysis",
                reason=f"Planned {len(state.tasks)} tasks with automatic dependency resolution",
                confidence=0.7,
                iteration=state.iteration,
            )
        )

    return state
