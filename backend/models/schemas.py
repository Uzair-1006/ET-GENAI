from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum


class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    ON_HOLD = "on_hold"


class TaskPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class TaskConfidence(BaseModel):
    """Confidence scoring schema"""

    overall: float = 0.8
    priority_confidence: float = 0.8
    owner_confidence: float = 0.8
    deadline_confidence: float = 0.8


class TaskDependency(BaseModel):
    """Task dependency schema"""

    depends_on: List[str] = []
    blocked_by: List[str] = []
    dependency_reason: str = ""


class AgentOpinion(BaseModel):
    """Agent opinion schema"""

    agent: str
    opinion_type: str
    suggested_value: str
    confidence: float
    reason: str


class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    owner: str = Field(..., min_length=1, max_length=100)
    deadline: str
    status: TaskStatus = TaskStatus.PENDING
    priority: TaskPriority = TaskPriority.MEDIUM


class TaskCreate(TaskBase):
    pass


class Task(TaskBase):
    id: str = Field(alias="_id")
    created_at: datetime
    # Enhanced fields
    risk_level: Optional[RiskLevel] = RiskLevel.LOW
    confidence: Optional[TaskConfidence] = None
    dependencies: Optional[TaskDependency] = None
    agent_opinions: Optional[List[AgentOpinion]] = []


class LogBase(BaseModel):
    agent: str = Field(..., min_length=1, max_length=100)
    action: str = Field(..., min_length=1, max_length=500)
    reason: str = Field(..., min_length=1, max_length=2000)


class LogCreate(LogBase):
    pass


class Log(LogBase):
    id: str = Field(alias="_id")
    timestamp: datetime
    # Enhanced fields
    confidence: Optional[float] = None
    disagreements: Optional[List[str]] = []
    iteration: Optional[int] = 0


class GoalEvaluation(BaseModel):
    """Goal evaluation schema"""

    goal: str
    success_criteria: str
    achieved: bool
    score: float
    gaps: List[str] = []
    suggestions: List[str] = []


class ExecutionMetadata(BaseModel):
    """Execution metadata schema"""

    total_tasks: int
    total_logs: int
    iterations: int
    started_at: str
    ended_at: str
    goal_provided: bool


class ProcessRequest(BaseModel):
    """Enhanced request schema with goal support"""

    input: str = Field(..., min_length=1)
    goal: Optional[str] = Field(None, max_length=500, description="Goal to achieve")
    success_criteria: Optional[str] = Field(
        None, max_length=500, description="What success looks like"
    )


class EvaluationSummarySchema(BaseModel):
    """Strategic evaluation summary schema"""

    verdict: str = "In Progress"
    core_issue: str = ""
    biggest_risk: str = ""
    recommendation: str = ""


class IterationDiffSchema(BaseModel):
    """Iteration diff schema with improvement tracking"""

    before_snapshot: int = 0
    after_snapshot: int = 0
    changes: List[str] = []
    improvement_summary: str = ""
    dependency_improvements: List[str] = []
    owner_improvements: List[str] = []


class ProcessResponse(BaseModel):
    """Enhanced response schema"""

    tasks: List[Dict[str, Any]]
    logs: List[Dict[str, Any]]
    goal_evaluation: Optional[GoalEvaluation] = None
    evaluation_summary: Optional[EvaluationSummarySchema] = None
    iteration_diff: Optional[IterationDiffSchema] = None
    execution_timeline: List[Dict[str, Any]] = []
    disagreements: List[Dict[str, Any]] = []
    metadata: ExecutionMetadata


class ErrorResponse(BaseModel):
    error: str
    details: Optional[str] = None
