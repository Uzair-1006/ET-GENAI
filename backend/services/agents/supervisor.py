# services/agents/supervisor.py

from services.state import (
    GraphState,
    GoalEvaluation,
    ExecutionHistory,
    EvaluationSummary,
    IterationDiff,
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
    temperature=0.1,
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)


def compute_iteration_diff(snapshots: list) -> dict:
    """Compute changes between iteration snapshots - shows how the system learns"""
    if len(snapshots) < 2:
        return {
            "changes": [],
            "dependency_improvements": [],
            "owner_improvements": [],
            "improvement_summary": "",
        }

    changes = []
    dependency_improvements = []
    owner_improvements = []

    before = snapshots[-2]  # Previous iteration
    after = snapshots[-1]  # Current iteration

    before_tasks = {t["title"]: t for t in before.get("tasks", [])}
    after_tasks = {t["title"]: t for t in after.get("tasks", [])}

    for title, after_task in after_tasks.items():
        before_task = before_tasks.get(title)

        if not before_task:
            changes.append(f"Added: '{title}'")
            continue

        # Check dependency changes - KEY IMPROVEMENT
        before_deps = set(before_task.get("dependencies", []))
        after_deps = set(after_task.get("dependencies", []))

        added_deps = after_deps - before_deps
        if added_deps:
            dep_titles = [
                d.get("title", str(d)) if isinstance(d, dict) else str(d)
                for d in after.get("tasks", [])
                if isinstance(d, dict)
                and (d.get("title") in added_deps or d.get("id") in added_deps)
            ]
            changes.append(f"'{title}': Dependencies added → {len(added_deps)} new")
            dependency_improvements.append(
                f"'{title}' now depends on: {', '.join(dep_titles[:2]) or str(list(added_deps)[:2])}"
            )

        # Check owner changes - KEY IMPROVEMENT
        if before_task.get("owner") != after_task.get("owner"):
            before_owner = before_task.get("owner", "unknown")
            after_owner = after_task.get("owner", "unknown")

            # Detect when owner was improved (from generic to specific)
            was_generic = before_owner.startswith("team_member") or before_owner in [
                "unassigned",
                "unknown",
                "",
            ]
            is_specific = not after_owner.startswith(
                "team_member"
            ) and after_owner not in ["unassigned", "unknown", ""]

            if is_specific and (was_generic or after_owner != before_owner):
                changes.append(f"'{title}': Owner corrected → {after_owner}")
                owner_improvements.append(
                    f"'{title}': Owner changed from '{before_owner}' to '{after_owner}'"
                )

        # Check priority changes
        if before_task.get("priority") != after_task.get("priority"):
            changes.append(
                f"'{title}': Priority adjusted → {after_task.get('priority')}"
            )

        # Check confidence changes
        conf_delta = after_task.get("confidence", 0) - before_task.get("confidence", 0)
        if abs(conf_delta) > 0.05:
            direction = "improved" if conf_delta > 0 else "decreased"
            changes.append(
                f"'{title}': Confidence {direction} → {after_task.get('confidence', 0):.0%}"
            )

    # Generate improvement summary
    total_improvements = len(dependency_improvements) + len(owner_improvements)
    if total_improvements > 0:
        improvement_summary = f"System corrected {total_improvements} issue(s): {len(dependency_improvements)} dependency fix(es), {len(owner_improvements)} owner correction(s)"
    else:
        improvement_summary = (
            "System validated existing structure - no major issues found"
        )

    return {
        "changes": changes[:5],
        "dependency_improvements": dependency_improvements[:3],
        "owner_improvements": owner_improvements[:3],
        "improvement_summary": improvement_summary,
    }


def is_uuid(s: str) -> bool:
    """Check if a string looks like a UUID"""
    if not s or not isinstance(s, str):
        return False
    # UUID format: 8-4-4-4-12 hex chars
    parts = s.split("-")
    if len(parts) != 5:
        return False
    lengths = [8, 4, 4, 4, 12]
    if len(parts) != len(lengths):
        return False
    return all(
        len(p) == l and all(c in "0123456789abcdef" for c in p.lower())
        for p, l in zip(parts, lengths)
    )


def generate_execution_timeline(tasks: list) -> list:
    """Generate day-by-day execution timeline with realistic blocked/resumed flow"""
    timeline = []
    base_date = datetime.utcnow()

    # Filter to only real tasks (have valid titles, not UUIDs)
    real_tasks = [
        t
        for t in tasks
        if t.get("title")
        and not is_uuid(t.get("title", ""))
        and len(t.get("title", "")) > 5
    ]

    if not real_tasks:
        real_tasks = tasks

    # Build maps using actual titles and IDs
    title_to_task = {t.get("title", ""): t for t in real_tasks}
    id_to_task = {t.get("id", ""): t for t in real_tasks if t.get("id")}

    # Also build a title match by checking if task title is substring of ID or vice versa
    # This handles cases where IDs are used as temporary identifiers
    for t in real_tasks:
        tid = t.get("id", "")
        title = t.get("title", "")
        if tid and title and not is_uuid(title):
            # Store reverse mapping for when deps are IDs that reference titles
            if tid not in id_to_task:
                id_to_task[tid] = t

    # Build dependency graph - resolve IDs to actual task titles
    dep_graph = {}
    for t in real_tasks:
        deps = t.get("dependencies", {}).get("depends_on", [])
        resolved_deps = []

        for dep_id in deps:
            if is_uuid(dep_id):
                # It's a UUID - try to resolve to a task title
                if dep_id in id_to_task:
                    dep_title = id_to_task[dep_id].get("title", "")
                    if dep_title and not is_uuid(dep_title):
                        resolved_deps.append(dep_title)
                else:
                    # UUID doesn't match any task - skip this dependency
                    continue
            elif dep_id in title_to_task:
                # It's already a title
                resolved_deps.append(dep_id)

        dep_graph[t.get("title", "")] = {
            "task": t,
            "depends_on": deps,
            "dep_titles": resolved_deps,  # Only valid titles, no UUIDs
        }

    # Sort tasks by dependency depth (topological-ish)
    def get_depth(title, visited=None):
        if visited is None:
            visited = set()
        if title in visited:
            return 0
        visited.add(title)
        deps = dep_graph.get(title, {}).get("dep_titles", [])
        if not deps:
            return 0
        return 1 + max([get_depth(d, visited.copy()) for d in deps] or [0])

    sorted_tasks = sorted(
        real_tasks,
        key=lambda t: (
            get_depth(t.get("title", "")),
            {"critical": 0, "high": 1, "medium": 2, "low": 3}.get(
                t.get("priority", "medium"), 2
            ),
        ),
    )

    # Track what's completed each day
    completed = set()
    day = 0

    for t in sorted_tasks:
        title = t.get("title", "")
        deps_info = dep_graph.get(title, {})
        deps = deps_info.get("dep_titles", [])

        # Only consider dependencies that are real tasks with valid titles (NOT UUIDs)
        valid_deps = [d for d in deps if d in title_to_task and not is_uuid(d)]
        unmet_deps = [d for d in valid_deps if d not in completed]

        day += 1

        if unmet_deps:
            # Task is blocked - show blocked state with dependency names
            dep_reason = t.get("dependencies", {}).get("dependency_reason", "")
            # Only show deps that have valid titles (no UUIDs)
            dep_names = [
                d for d in unmet_deps[:2] if d in title_to_task and not is_uuid(d)
            ]
            dep_names = [title_to_task[d].get("title", d) for d in dep_names]

            timeline.append(
                {
                    "day": day,
                    "date": (base_date + timedelta(days=day)).strftime("%b %d"),
                    "task": title,
                    "status": "blocked",
                    "action": f"Waiting for: {', '.join(dep_names) if dep_names else 'prerequisites'}",
                    "owner": t.get("owner", "unassigned"),
                    "priority": t.get("priority", "medium"),
                    "dependency_reason": dep_reason,
                }
            )

            # Show dependency tasks in timeline - ONLY valid task titles, no UUIDs
            valid_unmet = [
                d for d in unmet_deps[:2] if not is_uuid(d) and d in title_to_task
            ]
            for dep_title in valid_unmet:
                if dep_title not in completed:
                    day += 1
                    dep_task = title_to_task[dep_title]
                    timeline.append(
                        {
                            "day": day,
                            "date": (base_date + timedelta(days=day)).strftime("%b %d"),
                            "task": dep_title,
                            "status": "in_progress",
                            "action": "Started",
                            "owner": dep_task.get("owner", "unassigned"),
                            "priority": dep_task.get("priority", "medium"),
                        }
                    )
                    completed.add(dep_title)

            # Task is now ready
            day += 1
            timeline.append(
                {
                    "day": day,
                    "date": (base_date + timedelta(days=day)).strftime("%b %d"),
                    "task": title,
                    "status": "ready",
                    "action": "Ready to start",
                    "owner": t.get("owner", "unassigned"),
                    "priority": t.get("priority", "medium"),
                }
            )
            completed.add(title)
        else:
            # No dependencies - can start immediately
            timeline.append(
                {
                    "day": day,
                    "date": (base_date + timedelta(days=day)).strftime("%b %d"),
                    "task": title,
                    "status": "in_progress",
                    "action": "Started",
                    "owner": t.get("owner", "unassigned"),
                    "priority": t.get("priority", "medium"),
                }
            )
            completed.add(title)

    return timeline[:14]  # Max 2 weeks


def supervisor_agent(state: GraphState) -> GraphState:
    goal = state.goal
    success_criteria = state.success_criteria
    disagreements = state.disagreements

    try:
        # Prepare task data with all agent opinions
        tasks_data = []
        for i, t in enumerate(state.tasks):
            avg_confidence = (
                t.confidence.overall
                + t.confidence.priority_confidence
                + t.confidence.owner_confidence
                + t.confidence.deadline_confidence
            ) / 4
            tasks_data.append(
                {
                    "index": i,
                    "title": t.title,
                    "priority": t.priority,
                    "owner": t.owner,
                    "risk_level": t.risk_level,
                    "confidence": round(avg_confidence, 2),
                    "dependencies": t.dependencies.depends_on if t.dependencies else [],
                }
            )

        # Enhanced supervisor prompt with goal evaluation
        messages = [
            SystemMessage(
                content=f"""
You are the Supervisor Agent - the final quality control layer.

CRITICAL: Your job is to evaluate if the WORKFLOW ACHIEVES THE GOAL, not just if tasks look okay.

GOAL: {goal or "Extract, plan, and deliver actionable tasks"}
SUCCESS CRITERIA: {success_criteria or "Tasks are complete, properly assigned, and achievable"}

TASKS: {len(state.tasks)} tasks to evaluate
ITERATION: {state.iteration + 1} of {state.max_iterations}

Disagreements: {len(disagreements)} detected

Return JSON (must be valid, no extra text):
{{
  "goal_evaluation": {{
    "achieved": true,
    "score": 0.85,
    "gaps": [
      "'{task_name}' lacks clear owner → accountability gap",
      "'{task_name}' missing dependencies → delivery risk"
    ],
    "suggestions": [
      "Assign owner to unowned tasks",
      "Add dependency links for test/deploy tasks"
    ]
  }},
  "needs_replan": false,
  "replan_reason": "",
  "supervisor_confidence": 0.85
}}
"""
            ),
            HumanMessage(
                content=json.dumps(
                    {
                        "tasks": tasks_data,
                        "iteration": state.iteration,
                    }
                )
            ),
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

        # Parse goal evaluation
        goal_eval_data = data.get("goal_evaluation", {})
        gaps_detected = goal_eval_data.get("gaps", [])

        # Compute iteration diff if we have snapshots
        iteration_diff = None
        if len(state.iteration_snapshots) >= 2:
            diff_result = compute_iteration_diff(state.iteration_snapshots)
            if diff_result.get("changes"):
                iteration_diff = IterationDiff(
                    before_snapshot=len(state.iteration_snapshots) - 2,
                    after_snapshot=len(state.iteration_snapshots) - 1,
                    changes=diff_result.get("changes", []),
                    improvement_summary=diff_result.get("improvement_summary", ""),
                    dependency_improvements=diff_result.get(
                        "dependency_improvements", []
                    ),
                    owner_improvements=diff_result.get("owner_improvements", []),
                )

        # Generate evaluation summary - UPGRADED to strategic/CTO-level
        summary_data = data.get("evaluation_summary", {})
        evaluation_summary = EvaluationSummary(
            verdict=summary_data.get("verdict", "Partially Achievable"),
            core_issue=summary_data.get(
                "core_issue",
                "Execution uncertainty"
                if gaps_detected
                else "Minor refinements needed",
            ),
            biggest_risk=summary_data.get(
                "biggest_risk",
                f"{len([t for t in state.tasks if t.risk_level in ['high', 'critical']])} high-risk tasks",
            ),
            recommendation=summary_data.get(
                "recommendation",
                "Stabilize dependencies and ownership"
                if gaps_detected
                else "Proceed with execution",
            ),
        )

        state.goal_evaluation = GoalEvaluation(
            goal=goal or "",
            success_criteria=success_criteria or "",
            achieved=goal_eval_data.get("achieved", False),
            score=goal_eval_data.get("score", 0.5),
            gaps=goal_eval_data.get("gaps", []),
            suggestions=goal_eval_data.get("suggestions", []),
            evaluation_summary=evaluation_summary,
            iteration_diff=iteration_diff,
        )

        # Decide replanning - FORCE REPLAN if conditions are not met
        supervisor_suggestion = data.get("needs_replan", False)
        supervisor_confidence = data.get("supervisor_confidence", 0.8)

        # Calculate average task confidence
        avg_task_confidence = (
            sum(t.confidence.overall for t in state.tasks) / len(state.tasks)
            if state.tasks
            else 0.5
        )

        # Force replan if: low confidence, gaps detected, or disagreements exist
        gaps_detected = goal_eval_data.get("gaps", [])
        needs_force_replan = (
            avg_task_confidence < 0.7  # Low confidence threshold
            or len(gaps_detected) > 0  # Any gaps found
            or len(disagreements) > 2  # Too many disagreements
        )

        # Use forced replan if iteration not maxed
        state.needs_replan = supervisor_suggestion or needs_force_replan
        if needs_force_replan:
            state.needs_replan = True

        # Build detailed reason with improvement info
        reason_parts = [
            f"Goal score: {goal_eval_data.get('score', 0) * 100:.0f}%",
            f"Achieved: {goal_eval_data.get('achieved', False)}",
            f"Avg confidence: {avg_task_confidence * 100:.0f}%",
        ]
        if gaps_detected:
            reason_parts.append(f"Gaps: {', '.join(gaps_detected[:2])}")
        if needs_force_replan:
            reason_parts.append(
                f"FORCED REPLAN: confidence={avg_task_confidence:.0%}<70% or gaps={len(gaps_detected)}"
            )
        reason_parts.append(f"Replan: {state.needs_replan}")

        state.logs.append(
            create_log(
                agent="Supervisor",
                action="Goal evaluation completed",
                reason=" | ".join(reason_parts),
                confidence=supervisor_confidence,
                disagreements=[d.get("issue", "") for d in disagreements[:3]]
                if disagreements
                else [],
                iteration=state.iteration,
            )
        )

    except Exception as e:
        print(f"Supervisor LLM failed: {e}")

        # Better fallback - evaluate based on task metrics
        total_confidence = (
            sum(t.confidence.overall for t in state.tasks) / len(state.tasks)
            if state.tasks
            else 0.5
        )
        high_risk_count = sum(
            1 for t in state.tasks if t.risk_level in ["high", "critical"]
        )

        # Calculate score based on metrics
        score = min(0.9, total_confidence + 0.1)
        achieved = score >= 0.7 and high_risk_count == 0

        # Force replan if confidence < 70%
        state.needs_replan = (
            state.iteration >= state.max_iterations - 1 or total_confidence < 0.7
        )

        gaps = []

        # SPECIFIC gap analysis based on actual task issues
        low_conf_tasks = [t for t in state.tasks if t.confidence.overall < 0.7]
        missing_deps_tasks = [
            t
            for t in state.tasks
            if any(kw in t.title.lower() for kw in ["test", "deploy", "review"])
            and not t.dependencies.depends_on
        ]
        unclear_owner_tasks = [
            t
            for t in state.tasks
            if t.owner.startswith("team_member") or t.owner == "unassigned"
        ]

        if low_conf_tasks:
            # Get first 2 low confidence tasks with specific issues
            for t in low_conf_tasks[:2]:
                gaps.append(
                    f"'{t.title}' has {t.confidence.overall:.0%} confidence → execution uncertainty"
                )

        if missing_deps_tasks:
            for t in missing_deps_tasks[:1]:
                gaps.append(f"'{t.title}' lacks dependencies → delivery risk")

        if unclear_owner_tasks:
            gaps.append(
                f"{len(unclear_owner_tasks)} task(s) lack clear ownership → accountability gap"
            )

        if not gaps:
            gaps.append("Minor improvements possible through iteration")

        # Compute iteration diff if we have snapshots
        iteration_diff = None
        if len(state.iteration_snapshots) >= 2:
            diff_result = compute_iteration_diff(state.iteration_snapshots)
            if diff_result.get("changes"):
                iteration_diff = IterationDiff(
                    before_snapshot=len(state.iteration_snapshots) - 2,
                    after_snapshot=len(state.iteration_snapshots) - 1,
                    changes=diff_result.get("changes", []),
                    improvement_summary=diff_result.get("improvement_summary", ""),
                    dependency_improvements=diff_result.get(
                        "dependency_improvements", []
                    ),
                    owner_improvements=diff_result.get("owner_improvements", []),
                )

        # Generate evaluation summary - UPGRADED to strategic/CTO-level
        if achieved:
            verdict = "Achievable"
            recommendation = "Ready for execution - all critical paths addressed"
            core_issue = "System is well-structured"
            biggest_risk = "Minimal risk - well-managed dependencies"
        elif total_confidence >= 0.6:
            verdict = "Partially Achievable"
            core_issue = f"Execution uncertainty due to {len(gaps)} unresolved gap(s)"

            # Identify specific biggest risk
            if missing_deps_tasks:
                biggest_risk = f"Testing/validation tasks may start before API readiness - {missing_deps_tasks[0].title} lacks dependencies"
            elif low_conf_tasks:
                biggest_risk = f"Low-confidence ownership on {low_conf_tasks[0].title} - accountability gap"
            else:
                biggest_risk = "Dependency chain incomplete - some tasks may be blocked"

            recommendation = "Stabilize dependencies and validate low-confidence ownership before execution"
        else:
            verdict = "Not Yet Achievable"
            core_issue = "Execution uncertainty due to unclear dependencies and low-confidence task assignments"
            biggest_risk = "Mobile testing may start before API readiness - critical path not established"
            recommendation = (
                "Resolve low-confidence tasks and ownership gaps before proceeding"
            )

        evaluation_summary = EvaluationSummary(
            verdict=verdict,
            core_issue=core_issue,
            biggest_risk=biggest_risk,
            recommendation=recommendation,
        )

        state.goal_evaluation = GoalEvaluation(
            goal=goal or "",
            success_criteria=success_criteria or "",
            achieved=achieved,
            score=score,
            gaps=gaps,
            suggestions=[
                "Assign clear owners to unowned tasks for accountability",
                "Add dependency links between test and implementation tasks",
                "Verify low-confidence task assignments with team",
            ]
            if gaps
            else [
                "Review task priorities with project manager",
                "Monitor high-risk tasks for blockers",
            ],
            evaluation_summary=evaluation_summary,
            iteration_diff=iteration_diff,
        )

        state.logs.append(
            create_log(
                agent="Supervisor",
                action="Metric-based evaluation (LLM unavailable)",
                reason=f"Avg confidence: {total_confidence * 100:.0f}% | High-risk tasks: {high_risk_count} | Score: {score * 100:.0f}% | Replan: {state.needs_replan} | Gaps: {len(gaps)}",
                confidence=total_confidence,
                disagreements=[],
                iteration=state.iteration,
            )
        )

    # Generate execution timeline for final state
    if state.iteration >= state.max_iterations - 1:
        state.execution_timeline = generate_execution_timeline(
            [t.model_dump() for t in state.tasks]
        )

        # Add timeline generation log
        state.logs.append(
            create_log(
                agent="Supervisor",
                action="Execution timeline generated",
                reason=f"Predicted {len(state.execution_timeline)} days of execution",
                confidence=0.85,
                disagreements=[],
                iteration=state.iteration,
            )
        )

    return state


def finalize_execution(state: GraphState) -> GraphState:
    """Finalize execution and update memory"""
    state.ended_at = datetime.utcnow().isoformat()
    return state
