# services/state.py

from typing import List, Dict, Any
from pydantic import BaseModel

class Task(BaseModel):
    id: str
    title: str
    description: str
    owner: str
    priority: str
    deadline: str
    status: str = "pending"

class Log(BaseModel):
    agent: str
    action: str
    reason: str   # final explanation (cleaned)
    timestamp: str

class GraphState(BaseModel):
    input_text: str
    tasks: List[Task] = []
    logs: List[Log] = []

    iteration: int = 0
    max_iterations: int = 2

    needs_replan: bool = False