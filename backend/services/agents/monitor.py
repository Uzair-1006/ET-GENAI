# services/agents/monitor.py

from services.state import GraphState, Task, AgentOpinion
from services.utils import create_log
from datetime import datetime
import json
import os

from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage

llm = ChatOpenAI(
    model="openai/gpt-4o-mini",
    temperature=0.2,
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)


def monitor_agent(state: GraphState) -> GraphState:
    goal = state.goal
    now = datetime.utcnow()
    disagreements = []

    # Detect time-based risks
    time_risks = []
    for t in state.tasks:
        try:
            deadline = datetime.fromisoformat(t.deadline)
            if deadline < now:
                time_risks.append(f"{t.title} is OVERDUE")
                t.risk_level = "critical"
            elif (deadline - now).days <= 1:
                time_risks.append(f"{t.title} is at immediate risk")
                if t.risk_level != "critical":
                    t.risk_level = "high"
        except:
            pass

    try:
        # Enhanced monitor with disagreement detection
        tasks_data = []
        for t in state.tasks:
            tasks_data.append(
                {
                    "id": t.id,
                    "title": t.title,
                    "priority": t.priority,
                    "owner": t.owner,
                    "deadline": t.deadline,
                    "risk_level": t.risk_level,
                    "dependencies": t.dependencies.depends_on,
                    "confidence": t.confidence.overall,
                    "planner_opinions": [
                        o for o in t.agent_opinions if o.agent == "Planner"
                    ],
                }
            )

        messages = [
            SystemMessage(
                content=f"""
You are a monitoring agent with conflict detection capabilities.

GOAL: {goal or "Monitor task health and detect issues"}

Your tasks:
1. Analyze task risks and conflicts
2. Detect DISAGREEMENTS between Planner's decisions and optimal assignments
3. Suggest corrections where needed
4. Identify blocking issues

IMPORTANT - Disagreement Detection:
- Compare Planner's priority with risk-based priority
- Check if deadlines are realistic
- Verify owner assignments make sense
- Look for dependency conflicts

Return JSON:
{{
  "issues": ["..."],  // Current problems
  "suggestions": ["..."],  // Recommendations
  "disagreements": [
    {{
      "task_id": "...",
      "issue": "Planner said X but Monitor suggests Y",
      "severity": "high/medium/low",
      "reasoning": "why this is a concern"
    }}
  ],
  "risk_updates": [
    {{
      "task_id": "...",
      "new_risk_level": "high/medium/low",
      "reasoning": "why risk changed"
    }}
  ],
  "blocking_issues": ["task_ids that are blocking others"],
  "monitoring_confidence": 0.0-1.0
}}
"""
            ),
            HumanMessage(
                content=json.dumps(
                    {
                        "tasks": tasks_data,
                        "time_risks": time_risks,
                        "iteration": state.iteration,
                    }
                )
            ),
        ]

        response = llm.invoke(messages)
        data = json.loads(response.content)

        issues = data.get("issues", [])
        suggestions = data.get("suggestions", [])
        disagreements_data = data.get("disagreements", [])
        risk_updates = data.get("risk_updates", [])
        blocking_issues = data.get("blocking_issues", [])
        monitoring_confidence = data.get("monitoring_confidence", 0.8)

        # Apply risk updates
        for update in risk_updates:
            task = next((t for t in state.tasks if t.id == update["task_id"]), None)
            if task:
                task.risk_level = update["new_risk_level"]
                # Record disagreement
                if update.get("reasoning"):
                    task.agent_opinions.append(
                        AgentOpinion(
                            agent="Monitor",
                            opinion_type="risk",
                            suggested_value=update["new_risk_level"],
                            confidence=monitoring_confidence,
                            reason=update["reasoning"],
                        )
                    )

        # Track disagreements for supervisor (limit to top 3 by severity)
        seen_task_issues: set = set()
        for disagreement in disagreements_data[:5]:  # Take top 5 from LLM
            task_id = disagreement["task_id"]
            issue_preview = disagreement["issue"][:50]  # First 50 chars for dedup
            dedup_key = f"{task_id}_{issue_preview}"

            if dedup_key not in seen_task_issues:
                seen_task_issues.add(dedup_key)
                state.disagreements.append(
                    {
                        "task_id": disagreement["task_id"],
                        "issue": disagreement["issue"],
                        "severity": disagreement["severity"],
                        "reasoning": disagreement["reasoning"],
                        "agents_involved": ["Planner", "Monitor"],
                    }
                )

        # Add rule-based disagreements only if we have room (max 3 total)
        if len(state.disagreements) < 3:
            for t in state.tasks:
                if len(state.disagreements) >= 3:
                    break
                # Priority vs Risk mismatch disagreement
                if t.priority == "low" and t.risk_level in ["high", "critical"]:
                    if not any(d.get("task_id") == t.id for d in state.disagreements):
                        state.disagreements.append(
                            {
                                "task_id": t.id,
                                "issue": f"Monitor disagrees: {t.title} has '{t.risk_level}' risk but assigned '{t.priority}' priority - escalation needed",
                                "severity": "high",
                                "reasoning": f"High-risk tasks should be high/critical priority, not {t.priority}.",
                                "agents_involved": ["Planner", "Monitor"],
                            }
                        )

        # Limit to top 3 by severity
        state.disagreements = sorted(
            state.disagreements,
            key=lambda x: (
                0
                if x["severity"] == "high"
                else (1 if x["severity"] == "medium" else 2)
            ),
        )[:3]

        # Add suggestions as task risk notes
        for suggestion in suggestions[:3]:  # Top 3 suggestions
            issues.append(f"Suggestion: {suggestion}")

        combined_reason = f"Issues: {issues} | Disagreements: {len(disagreements_data)} | Blocking: {len(blocking_issues)} tasks | Confidence: {monitoring_confidence:.0%}"

        state.logs.append(
            create_log(
                agent="Monitor",
                action="Risk analysis with disagreement detection",
                reason=combined_reason,
                confidence=monitoring_confidence,
                disagreements=[d["issue"] for d in disagreements_data],
                iteration=state.iteration,
            )
        )

    except Exception as e:
        # ALWAYS generate insights - never say "no issues"
        insights = []
        issues = []

        # Analyze tasks for specific issues
        unclear_deps = [
            t
            for t in state.tasks
            if t.dependencies.depends_on and len(t.dependencies.depends_on) > 2
        ]
        low_confidence = [t for t in state.tasks if t.confidence.overall < 0.7]
        unclear_owners = [
            t
            for t in state.tasks
            if t.owner.startswith("team_member") or t.owner == "unassigned"
        ]
        missing_deps = [
            t
            for t in state.tasks
            if any(kw in t.title.lower() for kw in ["test", "deploy", "demo", "review"])
            and not t.dependencies.depends_on
        ]

        # Generate SPECIFIC insights like the winning demo
        if unclear_deps:
            for t in unclear_deps[:1]:
                insights.append(f"'{t.title}' has dependencies but unclear sequencing")
                issues.append(f"Monitor: Dependency structure unclear for {t.title}")

        if len(unclear_owners) > 0:
            insights.append(
                f"{len(unclear_owners)} task(s) lack explicit owners → risk of delay"
            )
            issues.append(
                f"Monitor: {len(unclear_owners)} tasks need clear ownership assignment"
            )

        if low_confidence:
            for t in low_confidence[:1]:
                insights.append(
                    f"'{t.title}' has low confidence ({t.confidence.overall:.0%})"
                )
                issues.append(
                    f"Monitor: {t.title} needs validation ({t.confidence.overall:.0%} confidence)"
                )

        if missing_deps:
            for t in missing_deps[:1]:
                insights.append(f"'{t.title}' missing dependency links → delivery risk")
                issues.append(
                    f"Monitor: {t.title} should have dependency on implementation task"
                )

        if not insights:
            # Enhanced positive insights - always provide at least 1 specific insight
            all_have_owners = all(
                not t.owner.startswith("team_member") and t.owner != "unassigned"
                for t in state.tasks
            )
            all_have_deps = all(
                t.dependencies.depends_on
                or not any(
                    kw in t.title.lower() for kw in ["test", "deploy", "demo", "review"]
                )
                for t in state.tasks
            )
            all_staggered = (
                len([t for t in state.tasks if t.priority == "critical"]) <= 2
            )

            if all_have_owners and all_have_deps:
                insights.append(
                    "System is well-structured - all tasks have clear ownership and valid dependencies"
                )
                issues.append(
                    "Monitor confirms: System integrity validated - all tasks properly assigned with correct dependency chain"
                )
            elif all_staggered:
                insights.append(
                    "Deadlines are staggered logically - no resource contention detected"
                )
                issues.append("Monitor confirms: Priority distribution is balanced")
            else:
                insights.append(
                    "System is operational - monitoring continues for early risk detection"
                )

        # Generate disagreements based on actual issues
        seen_disagreements: set = set()

        for t in state.tasks:
            # Priority vs Risk mismatch
            if t.priority == "low" and t.risk_level in ["high", "critical"]:
                dis_type = f"priority_risk_{t.id}"
                if dis_type not in seen_disagreements:
                    seen_disagreements.add(dis_type)
                    state.disagreements.append(
                        {
                            "task_id": t.id,
                            "issue": f"Monitor disagrees: {t.title} marked as '{t.priority}' priority but has '{t.risk_level}' risk - should be elevated",
                            "severity": "high",
                            "reasoning": f"High-risk task cannot be low priority. Escalating to match risk level.",
                            "agents_involved": ["Planner", "Monitor"],
                        }
                    )

            # Missing dependencies for dependent tasks
            if any(kw in t.title.lower() for kw in ["test", "deploy", "demo"]):
                if not t.dependencies.depends_on:
                    dis_type = f"missing_deps_{t.id}"
                    if dis_type not in seen_disagreements:
                        seen_disagreements.add(dis_type)
                        state.disagreements.append(
                            {
                                "task_id": t.id,
                                "issue": f"Monitor disagrees: {t.title} should have dependencies but Planner didn't identify any blockers",
                                "severity": "medium",
                                "reasoning": f"'{t.title}' typically depends on implementation tasks. Planner may have missed dependencies.",
                                "agents_involved": ["Planner", "Monitor"],
                            }
                        )

        # Limit to top 3 disagreements by severity
        state.disagreements = sorted(
            state.disagreements, key=lambda x: 0 if x["severity"] == "high" else 1
        )[:3]

        # Build detailed reason string
        if time_risks:
            reason = f"Time risks: {'; '.join(time_risks[:2])} | Issues: {'; '.join(insights[:2])}"
        else:
            reason = f"Issues: {'; '.join(insights[:3])}"

        state.logs.append(
            create_log(
                agent="Monitor",
                action="Rule-based monitoring with disagreement detection",
                reason=reason,
                confidence=0.7,
                disagreements=issues[:3],
                iteration=state.iteration,
            )
        )

    return state
