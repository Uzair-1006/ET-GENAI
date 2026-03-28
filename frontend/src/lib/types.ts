export interface Task {
  title: string;
  owner: string;
  priority: string;
  deadline: string;
  status: string;
  _id: string;
  created_at: string;
}

export interface Log {
  agent: string;
  action: string;
  reason: string;
  _id: string;
  timestamp: string;
}

export interface ProcessResponse {
  tasks: Task[];
  logs: Log[];
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
