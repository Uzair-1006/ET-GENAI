# services/state.py

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class TaskDependency(BaseModel):
    """Task dependency model"""

    depends_on: List[str] = []  # List of task IDs this task depends on
    blocked_by: List[str] = []  # List of task IDs blocking this task
    dependency_reason: str = ""  # REQUIRED: Why this task depends on listed tasks


class TaskConfidence(BaseModel):
    """Confidence scoring for task attributes"""

    overall: float = Field(default=0.8, ge=0.0, le=1.0)
    priority_confidence: float = Field(default=0.8, ge=0.0, le=1.0)
    owner_confidence: float = Field(default=0.8, ge=0.0, le=1.0)
    deadline_confidence: float = Field(default=0.8, ge=0.0, le=1.0)
    reasoning: str = ""  # Explanation for how confidence was determined


class AgentOpinion(BaseModel):
    """Record of an agent's opinion on a task"""

    agent: str
    opinion_type: str  # priority, risk, owner, deadline
    suggested_value: str
    confidence: float
    reason: str


class Task(BaseModel):
    id: str
    title: str
    description: str
    owner: str
    priority: str
    deadline: str
    status: str = "pending"

    # New fields
    dependencies: TaskDependency = Field(default_factory=TaskDependency)
    confidence: TaskConfidence = Field(default_factory=TaskConfidence)
    agent_opinions: List[AgentOpinion] = []
    risk_level: str = "low"
    estimated_hours: Optional[float] = None


class Log(BaseModel):
    agent: str
    action: str
    reason: str
    timestamp: str

    # Enhanced logging
    confidence: Optional[float] = None
    disagreements: List[str] = []  # List of disagreement reasons
    iteration: int = 0


class ExecutionHistory(BaseModel):
    """Record of a past execution for learning"""

    timestamp: str
    goal: str
    input_text: str
    tasks_count: int
    success: bool
    iteration_count: int
    issues: List[str] = []
    learnings: List[str] = []


class Memory(BaseModel):
    """Persistent memory of past executions"""

    history: List[ExecutionHistory] = []
    failed_patterns: List[str] = []  # Patterns that often cause failures
    successful_patterns: List[str] = []  # Patterns that lead to success
    common_issues: List[str] = []  # Frequently encountered issues


class EvaluationSummary(BaseModel):
    """Strategic evaluation summary from supervisor"""

    verdict: str = "In Progress"  # Achievable, Partially Achievable, Not Achievable
    core_issue: str = ""
    biggest_risk: str = ""
    recommendation: str = ""


class IterationDiff(BaseModel):
    """Changes between iterations - shows how the system learns from its own mistakes"""

    before_snapshot: int
    after_snapshot: int
    changes: List[str] = []  # Human-readable changes
    improvement_summary: str = ""  # Summary of what got better
    dependency_improvements: List[str] = []  # Tasks where dependencies were fixed
    owner_improvements: List[str] = []  # Tasks where owners were corrected


class GoalEvaluation(BaseModel):
    """Goal evaluation result"""

    goal: str
    success_criteria: str
    achieved: bool
    score: float = Field(ge=0.0, le=1.0)
    gaps: List[str] = []
    suggestions: List[str] = []
    evaluation_summary: Optional[EvaluationSummary] = None
    iteration_diff: Optional[IterationDiff] = None


class GraphState(BaseModel):
    input_text: str
    goal: str = ""  # NEW: Goal-driven system
    success_criteria: str = ""  # NEW: Success criteria for goal

    tasks: List[Task] = []
    logs: List[Log] = []

    iteration: int = 0
    max_iterations: int = (
        2  # Limit to 2 for clean demo: iteration 1 -> bad, iteration 2 -> improved
    )

    needs_replan: bool = False

    # NEW: Memory layer
    memory: Memory = Field(default_factory=Memory)

    # NEW: Goal evaluation
    goal_evaluation: Optional[GoalEvaluation] = None

    # NEW: Disagreement tracking
    disagreements: List[Dict[str, Any]] = []

    # NEW: Iteration snapshots for diff comparison
    iteration_snapshots: List[Dict[str, Any]] = []

    # NEW: Execution timeline simulation
    execution_timeline: List[Dict[str, Any]] = []

    # NEW: Execution metadata
    started_at: str = ""
    ended_at: str = ""

    class Config:
        arbitrary_types_allowed = True
