# services/utils.py

from datetime import datetime
from .state import Log

def create_log(agent: str, action: str, reason: str) -> Log:
    return Log(
        agent=agent,
        action=action,
        reason=reason,
        timestamp=datetime.utcnow().isoformat()
    )