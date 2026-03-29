export interface Task {
  title: string;
  owner: string;
  priority: string;
  deadline: string;
  status: string;
  id: string;
  _id?: string;
  created_at?: string;
  risk_level?: string;
  confidence?: {
    overall: number;
    reasoning?: string;
    priority_confidence?: number;
    owner_confidence?: number;
    deadline_confidence?: number;
  };
  dependencies?: { 
    depends_on: string[]; 
    blocked_by?: string[];
    dependency_reason?: string;
  };
}

export interface Log {
  agent: string;
  action: string;
  reason: string;
  _id: string;
  timestamp: string;
  confidence?: number;
  disagreements?: string[];
  iteration?: number;
}

export interface GoalEvaluation {
  goal: string;
  success_criteria: string;
  achieved: boolean;
  score: number;
  gaps: string[];
  suggestions: string[];
}

export interface EvaluationSummary {
  verdict: string;
  core_issue: string;
  biggest_risk: string;
  recommendation: string;
}

export interface IterationDiff {
  before_snapshot: number;
  after_snapshot: number;
  changes: string[];
}

export interface ExecutionTimelineEntry {
  day: number;
  date: string;
  task: string;
  status: string;
  action?: string;
  owner: string;
  priority: string;
}

export interface Disagreement {
  task_id: string;
  issue: string;
  severity: string;
  reasoning: string;
}

export interface Metadata {
  total_tasks: number;
  total_logs: number;
  iterations: number;
  started_at: string;
  ended_at: string;
  goal_provided: boolean;
}

export interface ProcessResponse {
  tasks: Task[];
  logs: Log[];
  goal_evaluation?: GoalEvaluation;
  evaluation_summary?: EvaluationSummary;
  iteration_diff?: IterationDiff;
  execution_timeline?: ExecutionTimelineEntry[];
  disagreements: Disagreement[];
  metadata: Metadata;
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
