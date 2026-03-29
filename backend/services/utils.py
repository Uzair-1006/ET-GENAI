# services/utils.py

from datetime import datetime
from typing import List, Optional
from .state import Log


def create_log(
    agent: str,
    action: str,
    reason: str,
    confidence: Optional[float] = None,
    disagreements: Optional[List[str]] = None,
    iteration: int = 0,
) -> Log:
    """Create a log entry with enhanced metadata"""
    return Log(
        agent=agent,
        action=action,
        reason=reason,
        timestamp=datetime.utcnow().isoformat(),
        confidence=confidence,
        disagreements=disagreements or [],
        iteration=iteration,
    )


def calculate_overall_confidence(task_confidences: List[float]) -> float:
    """Calculate weighted average confidence"""
    if not task_confidences:
        return 0.0
    return sum(task_confidences) / len(task_confidences)


def detect_confidence_threshold(confidence: float, threshold: float = 0.6) -> bool:
    """Check if confidence meets minimum threshold"""
    return confidence >= threshold
