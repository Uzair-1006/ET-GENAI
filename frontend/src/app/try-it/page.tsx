'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  FileText,
  Bot,
  Loader2,
  CheckCircle2,
  Calendar,
  User,
  AlertTriangle,
  Brain,
  ChevronRight,
  Zap,
  Layers,
  Shield,
  Target,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  Clock,
  GitBranch,
  MessageSquare
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const AGENT_ICONS: Record<string, JSX.Element> = {
  Parser: <FileText className="w-5 h-5" />,
  Planner: <Calendar className="w-5 h-5" />,
  Monitor: <AlertTriangle className="w-5 h-5" />,
  Supervisor: <Brain className="w-5 h-5" />,
};

const AGENT_COLORS: Record<string, string> = {
  Parser: 'from-blue-500 to-cyan-500',
  Planner: 'from-purple-500 to-pink-500',
  Monitor: 'from-orange-500 to-red-500',
  Supervisor: 'from-green-500 to-emerald-500',
};

const AGENT_STATES: Record<string, string[]> = {
  Parser: [
    'Reading transcript...',
    'Identifying action items...',
    'Extracting task names...',
    'Validating task structure...',
    'Assigning task IDs...',
  ],
  Planner: [
    'Analyzing task dependencies...',
    'Extracting person names...',
    'Assigning priorities...',
    'Setting deadlines...',
    'Building dependency graph...',
  ],
  Monitor: [
    'Scanning for risks...',
    'Checking deadlines...',
    'Detecting conflicts...',
    'Analyzing agent disagreements...',
    'Generating recommendations...',
  ],
  Supervisor: [
    'Evaluating goal alignment...',
    'Calculating confidence scores...',
    'Checking for gaps...',
    'Deciding on iterations...',
    'Finalizing workflow...',
  ],
};

const PRIORITY_COLORS: Record<string, string> = {
  high: 'bg-red-500/20 text-red-400 border-red-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  low: 'bg-green-500/20 text-green-400 border-green-500/30',
  critical: 'bg-red-600/20 text-red-300 border-red-600/30',
};

const RISK_COLORS: Record<string, string> = {
  low: 'bg-green-500/20 text-green-400',
  medium: 'bg-yellow-500/20 text-yellow-400',
  high: 'bg-orange-500/20 text-orange-400',
  critical: 'bg-red-500/20 text-red-400',
};

const SAMPLE_INPUTS = [
  {
    input: "Team meeting notes: John will fix the login bug, Sarah needs to prepare the quarterly report for the client, DevOps team to deploy v2.0 next week",
    goal: "Ensure project delivery on schedule with high quality",
    success_criteria: "All critical tasks assigned, risks mitigated, team aligned"
  },
  {
    input: "Sprint planning: Alice will handle auth module refactor, Bob to fix performance issues in dashboard, team demo Friday, security audit by end of month",
    goal: "Complete sprint successfully with all features delivered",
    success_criteria: "Tasks prioritized, dependencies identified, risks addressed"
  },
  {
    input: "Product sync: Need to update API documentation, mobile app needs testing, design team to create new landing page, budget review with finance team",
    goal: "Ship product on time with all features complete",
    success_criteria: "Clear ownership, realistic deadlines, blockers resolved"
  }
];

interface Task {
  title: string;
  owner: string;
  priority: string;
  deadline: string;
  status: string;
  id: string;
  _id?: string;
  risk_level?: string;
  confidence?: { overall: number; reasoning?: string };
  dependencies?: { 
    depends_on: string[]; 
    blocked_by?: string[];
    dependency_reason?: string;
  };
}

interface Log {
  agent: string;
  action: string;
  reason: string;
  _id: string;
  timestamp: string;
  confidence?: number;
  disagreements?: string[];
  iteration?: number;
}

interface GoalEvaluation {
  goal: string;
  success_criteria: string;
  achieved: boolean;
  score: number;
  gaps: string[];
  suggestions: string[];
}

interface Disagreement {
  task_id: string;
  issue: string;
  severity: string;
  reasoning: string;
}

interface Metadata {
  total_tasks: number;
  total_logs: number;
  iterations: number;
  started_at: string;
  ended_at: string;
  goal_provided: boolean;
}

interface EvaluationSummary {
  verdict: string;
  core_issue: string;
  biggest_risk: string;
  recommendation: string;
}

interface IterationDiff {
  before_snapshot: number;
  after_snapshot: number;
  changes: string[];
}

interface ExecutionTimelineEntry {
  day: number;
  date: string;
  task: string;
  status: string;
  action?: string;
  owner: string;
  priority: string;
}

interface ProcessResult {
  tasks: Task[];
  logs: Log[];
  goal_evaluation?: GoalEvaluation;
  evaluation_summary?: EvaluationSummary;
  iteration_diff?: IterationDiff;
  execution_timeline?: ExecutionTimelineEntry[];
  disagreements: Disagreement[];
  metadata: Metadata;
}

export default function TryIt() {
  const [input, setInput] = useState('');
  const [goal, setGoal] = useState('');
  const [successCriteria, setSuccessCriteria] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentAgent, setCurrentAgent] = useState<string | null>(null);
  const [agentStatus, setAgentStatus] = useState<string>('');
  const [thinkingStep, setThinkingStep] = useState<number>(0);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'tasks' | 'logs' | 'evaluation'>('tasks');
  
  // Enhanced state
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [executionPhase, setExecutionPhase] = useState<'idle' | 'running' | 'complete'>('idle');

  const processInput = async () => {
    if (!input.trim()) return;
    
    setIsProcessing(true);
    setError(null);
    setShowResults(false);
    setResult(null);
    setCurrentAgent(null);
    setProgress(0);
    setExecutionPhase('running');

    const phases = [
      { agent: 'Parser', status: 'Extracting tasks with goal alignment...', progress: 15 },
      { agent: 'Planner', status: 'Planning assignments with dependencies...', progress: 40 },
      { agent: 'Monitor', status: 'Detecting risks and disagreements...', progress: 65 },
      { agent: 'Supervisor', status: 'Evaluating goals and resolving conflicts...', progress: 85 },
    ];

    try {
      // Animate through phases with thinking states
      for (const phase of phases) {
        setCurrentAgent(phase.agent);
        setProgress(phase.progress);
        
        // Cycle through thinking states
        const states = AGENT_STATES[phase.agent] || ['Processing...'];
        for (let i = 0; i < states.length; i++) {
          setThinkingStep(i);
          setAgentStatus(states[i]);
          await new Promise(resolve => setTimeout(resolve, 400));
        }
      }

      // Call API
      const response = await fetch(`${API_URL}/api/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          input,
          goal: goal || undefined,
          success_criteria: successCriteria || undefined
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to process input');
      }

      const data: ProcessResult = await response.json();
      
      setProgress(100);
      setCurrentAgent(null);
      setAgentStatus('Complete!');
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setResult(data);
      setShowResults(true);
      setExecutionPhase('complete');

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setExecutionPhase('idle');
    } finally {
      setIsProcessing(false);
    }
  };

  const loadSample = (index: number) => {
    const sample = SAMPLE_INPUTS[index];
    setInput(sample.input);
    setGoal(sample.goal);
    setSuccessCriteria(sample.success_criteria);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'text-green-400';
    if (score >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <main className="min-h-screen bg-[#0f172a] text-white">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="relative z-10">
        {/* Navigation */}
        <nav className="border-b border-white/10 bg-black/30 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold">TaskFlow AI</span>
              </Link>
              <div className="flex items-center gap-8">
                <Link href="/" className="text-sm text-slate-300 hover:text-white">Home</Link>
                <Link href="/how-it-works" className="text-sm text-slate-300 hover:text-white">How It Works</Link>
                <Link href="/agents" className="text-sm text-slate-300 hover:text-white">AI Agents</Link>
                <Link href="/dashboard" className="text-sm text-slate-300 hover:text-white">Dashboard</Link>
              </div>
              <Link 
                href="/try-it" 
                className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-medium text-sm"
              >
                Try It Now
              </Link>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Try <span className="gradient-text">TaskFlow AI</span> Free
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Experience goal-driven AI with self-correction, disagreement detection, and confidence scoring.
            </p>
          </div>

          {/* Enhanced Agent Pipeline */}
          <div className="mb-12">
            <div className="flex items-center justify-center gap-4 flex-wrap">
              {['Parser', 'Planner', 'Monitor', 'Supervisor'].map((agent, index) => (
                <div key={agent} className="flex items-center gap-4">
                  <div className={`
                    px-6 py-4 rounded-2xl glass transition-all duration-500
                    ${currentAgent === agent ? `bg-gradient-to-r ${AGENT_COLORS[agent]} animate-pulse` : ''}
                    ${executionPhase === 'complete' && result ? 'ring-2 ring-green-500/50' : ''}
                  `}>
                    <div className="flex items-center gap-3">
                      <div className={`
                        w-10 h-10 rounded-xl flex items-center justify-center
                        bg-gradient-to-r ${AGENT_COLORS[agent]}
                        ${currentAgent === agent ? 'animate-bounce' : ''}
                      `}>
                        {AGENT_ICONS[agent]}
                      </div>
                      <div>
                        <div className="font-medium">{agent}</div>
                        {currentAgent === agent && (
                          <div className="text-xs text-white/70 flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            {AGENT_STATES[agent]?.[thinkingStep] || 'Processing...'}
                          </div>
                        )}
                        {executionPhase === 'complete' && result && (
                          <div className="text-xs text-green-400">✓ Complete</div>
                        )}
                      </div>
                    </div>
                  </div>
                  {index < 3 && <ChevronRight className="w-5 h-5 text-slate-600" />}
                </div>
              ))}
            </div>
            
            {/* Progress Bar */}
            {isProcessing && (
              <div className="max-w-2xl mx-auto mt-6">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-center text-sm text-slate-400 mt-2">{agentStatus}</p>
              </div>
            )}
          </div>

          {/* Input Section */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="glass rounded-3xl p-6">
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                    <Target className="w-4 h-4 text-purple-400" />
                    Goal (Optional but recommended)
                  </label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g., Ensure project delivery on schedule"
                    className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    Success Criteria (Optional)
                  </label>
                  <input
                    type="text"
                    value={successCriteria}
                    onChange={(e) => setSuccessCriteria(e.target.value)}
                    placeholder="e.g., All tasks assigned, risks mitigated"
                    className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500/50"
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-blue-400" />
                <span className="text-sm font-medium text-slate-300">Meeting Transcript</span>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your meeting notes here..."
                className="w-full h-32 bg-black/30 border border-white/10 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
              />
              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  <button onClick={() => loadSample(0)} className="px-3 py-1 text-xs glass rounded-lg hover:bg-white/10">Sample 1</button>
                  <button onClick={() => loadSample(1)} className="px-3 py-1 text-xs glass rounded-lg hover:bg-white/10">Sample 2</button>
                  <button onClick={() => loadSample(2)} className="px-3 py-1 text-xs glass rounded-lg hover:bg-white/10">Sample 3</button>
                </div>
                <button
                  onClick={processInput}
                  disabled={isProcessing || !input.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-medium flex items-center gap-2 disabled:opacity-50 hover:scale-105 transition-all"
                >
                  {isProcessing ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                  ) : (
                    <><Sparkles className="w-5 h-5" /> Generate Tasks</>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="max-w-4xl mx-auto mb-8">
              <div className="glass rounded-xl p-4 border border-red-500/30 bg-red-500/10">
                <div className="flex items-center gap-2 text-red-400">
                  <AlertCircle className="w-5 h-5" />
                  <span>{error}</span>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {showResults && result && (
            <div className="max-w-6xl mx-auto animate-slide-up space-y-8">
              {/* Goal Evaluation Card */}
              {result.goal_evaluation && (
                <div className="glass rounded-3xl p-6 border-2 border-purple-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <Target className="w-6 h-6 text-purple-400" />
                    <h3 className="text-xl font-bold">Goal Evaluation</h3>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      result.goal_evaluation.achieved 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {result.goal_evaluation.achieved ? '✓ Achieved' : '⚠ Partially Achieved'}
                    </span>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="p-4 rounded-xl bg-white/5">
                      <div className="text-sm text-slate-400 mb-1">Goal</div>
                      <div className="font-medium">{result.goal_evaluation.goal}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5">
                      <div className="text-sm text-slate-400 mb-1">Success Score</div>
                      <div className={`text-3xl font-bold ${getConfidenceColor(result.goal_evaluation.score)}`}>
                        {Math.round(result.goal_evaluation.score * 100)}%
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5">
                      <div className="text-sm text-slate-400 mb-1">Iterations</div>
                      <div className="text-3xl font-bold">{result.metadata.iterations}</div>
                    </div>
                  </div>

                  {result.goal_evaluation.gaps.length > 0 && (
                    <div className="mt-4 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                      <div className="flex items-center gap-2 text-yellow-400 mb-2">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="font-medium">Gaps Identified</span>
                      </div>
                      <ul className="space-y-1">
                        {result.goal_evaluation.gaps.map((gap, i) => (
                          <li key={i} className="text-sm text-yellow-200">• {gap}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Disagreements */}
              {result.disagreements.length > 0 && (
                <div className="glass rounded-3xl p-6 border-2 border-orange-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <MessageSquare className="w-6 h-6 text-orange-400" />
                    <h3 className="text-xl font-bold">Agent Disagreements Detected</h3>
                    <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-sm">
                      {result.disagreements.length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {result.disagreements.map((d, i) => (
                      <div key={i} className="p-4 rounded-xl bg-white/5 border-l-4 border-orange-500">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-4 h-4 text-orange-400" />
                          <span className="font-medium">{d.issue}</span>
                          <span className={`px-2 py-0.5 rounded text-xs ${
                            d.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                            d.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {d.severity}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400">{d.reasoning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                    activeTab === 'tasks' ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'glass hover:bg-white/10'
                  }`}
                >
                  <Layers className="w-5 h-5" />
                  Tasks ({result.tasks.length})
                </button>
                <button
                  onClick={() => setActiveTab('logs')}
                  className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                    activeTab === 'logs' ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'glass hover:bg-white/10'
                  }`}
                >
                  <Shield className="w-5 h-5" />
                  Decision Trail ({result.logs.length})
                </button>
                <button
                  onClick={() => setActiveTab('evaluation')}
                  className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                    activeTab === 'evaluation' ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'glass hover:bg-white/10'
                  }`}
                >
                  <TrendingUp className="w-5 h-5" />
                  Evaluation
                </button>
              </div>

              {/* Tasks Tab */}
              {activeTab === 'tasks' && (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {result.tasks.map((task, index) => (
                    <div key={task._id} className="glass rounded-2xl p-6 hover:scale-[1.02] transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <h4 className="font-semibold text-lg pr-2">{task.title}</h4>
                        <span className={`px-3 py-1 rounded-full text-xs border ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium}`}>
                          {task.priority}
                        </span>
                      </div>
                      
                      <div className="space-y-2 text-sm text-slate-400">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span className="capitalize">{task.owner}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(task.deadline)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          <span className={`px-2 py-0.5 rounded text-xs ${RISK_COLORS[task.risk_level || 'low']}`}>
                            {task.risk_level || 'low'} risk
                          </span>
                        </div>
                        {task.confidence && (
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            <span className={getConfidenceColor(task.confidence.overall)}>
                              {Math.round(task.confidence.overall * 100)}% confidence
                            </span>
                          </div>
                        )}
                        {task.confidence?.reasoning && (
                          <div className="mt-2 text-xs text-slate-400 space-y-1">
                            {task.confidence.reasoning.split(' | ').filter((reason, i, arr) => {
                              // Filter out repetitive "Dependencies: none" messages
                              if (reason.includes('Dependencies: none') && i > 0) return false;
                              // Filter out duplicate consecutive reasons
                              if (i > 0 && arr[i-1] === reason) return false;
                              return true;
                            }).map((reason, i) => (
                              <div key={i} className="flex items-start gap-1">
                                <span className="text-purple-400">•</span>
                                <span>{reason}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {task.dependencies && task.dependencies.depends_on && task.dependencies.depends_on.length > 0 && (
                          <div className="mt-2 p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                            <div className="flex items-center gap-2 mb-1">
                              <GitBranch className="w-4 h-4 text-purple-400" />
                              <span className="text-purple-500 text-xs font-medium">Depends on:</span>
                            </div>
                            <div className="space-y-1 pl-6">
                              {task.dependencies.depends_on.map((depId, idx) => {
                                // depId can be a task ID (uuid) or index (number)
                                const depTask = typeof depId === 'string' 
                                  ? result.tasks.find(t => t.id === depId || t._id === depId)
                                  : result.tasks[depId];
                                return depTask ? (
                                  <div key={idx} className="text-xs text-slate-300">
                                    → {depTask.title}
                                  </div>
                                ) : (
                                  <div key={idx} className="text-xs text-orange-400">
                                    → Task {depId} (pending)
                                  </div>
                                );
                              })}
                            </div>
                            {task.dependencies.dependency_reason && (
                              <p className="text-xs text-slate-400 mt-1 pl-6">
                                {task.dependencies.dependency_reason}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Logs Tab */}
              {activeTab === 'logs' && (
                <div className="space-y-3">
                  {result.logs.map((log, index) => (
                    <div key={`${log._id}-${index}`} className="glass rounded-xl p-5 hover:bg-white/5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-r ${AGENT_COLORS[log.agent] || 'from-gray-500 to-gray-600'}`}>
                          {AGENT_ICONS[log.agent] || <Bot className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                          <span className="font-medium">{log.agent}</span>
                          <span className="text-slate-500 ml-2">{log.action}</span>
                          {log.iteration !== undefined && (
                            <span className="ml-2 px-2 py-0.5 rounded bg-white/10 text-xs">
                              Iter {log.iteration + 1}
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-slate-500">{formatDate(log.timestamp)}</span>
                          {log.confidence && (
                            <div className={`text-xs ${getConfidenceColor(log.confidence)}`}>
                              {Math.round(log.confidence * 100)}%
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-slate-400 pl-[52px]">{log.reason}</p>
                      {log.disagreements && log.disagreements.length > 0 && (
                        <div className="mt-2 pl-[52px]">
                          <span className="text-xs text-orange-400">⚠ Disagreements: {log.disagreements.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Evaluation Tab */}
              {activeTab === 'evaluation' && result.goal_evaluation && (
                <div className="space-y-6">
                  {/* Strategic Summary Card */}
                  {result.evaluation_summary && (
                    <div className="glass rounded-3xl p-8 border-2 border-purple-500/30">
                      <div className="flex items-center gap-3 mb-6">
                        <Brain className="w-6 h-6 text-purple-400" />
                        <h3 className="text-xl font-bold">Strategic Evaluation</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          result.evaluation_summary.verdict === 'Achievable' ? 'bg-green-500/20 text-green-400' :
                          result.evaluation_summary.verdict === 'Partially Achievable' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {result.evaluation_summary.verdict}
                        </span>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="p-5 rounded-xl bg-white/5">
                          <div className="flex items-center gap-2 mb-3">
                            <AlertTriangle className="w-4 h-4 text-orange-400" />
                            <span className="text-sm font-medium text-slate-300">Core Issue</span>
                          </div>
                          <p className="text-sm text-slate-400">{result.evaluation_summary.core_issue}</p>
                        </div>
                        <div className="p-5 rounded-xl bg-white/5">
                          <div className="flex items-center gap-2 mb-3">
                            <Shield className="w-4 h-4 text-red-400" />
                            <span className="text-sm font-medium text-slate-300">Biggest Risk</span>
                          </div>
                          <p className="text-sm text-slate-400">{result.evaluation_summary.biggest_risk}</p>
                        </div>
                      </div>
                      
                      <div className="mt-4 p-5 rounded-xl bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20">
                        <div className="flex items-center gap-2 mb-3">
                          <Zap className="w-4 h-4 text-purple-400" />
                          <span className="text-sm font-medium text-slate-300">Recommendation</span>
                        </div>
                        <p className="text-white font-medium">{result.evaluation_summary.recommendation}</p>
                      </div>
                    </div>
                  )}

                  {/* Iteration Comparison */}
                  {result.iteration_diff && result.iteration_diff.changes.length > 0 && (
                    <div className="glass rounded-3xl p-8 border-2 border-cyan-500/30">
                      <div className="flex items-center gap-3 mb-6">
                        <RefreshCw className="w-6 h-6 text-cyan-400" />
                        <h3 className="text-xl font-bold">Self-Correction Results</h3>
                        <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-sm">
                          Iter {result.iteration_diff.before_snapshot + 1} → {result.iteration_diff.after_snapshot + 1}
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        {result.iteration_diff.changes.map((change, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center">
                              <TrendingUp className="w-4 h-4" />
                            </div>
                            <span className="text-sm text-slate-300">{change}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Execution Timeline */}
                  {result.execution_timeline && result.execution_timeline.length > 0 && (
                    <div className="glass rounded-3xl p-8 border-2 border-green-500/30">
                      <div className="flex items-center gap-3 mb-6">
                        <Calendar className="w-6 h-6 text-green-400" />
                        <h3 className="text-xl font-bold">Execution Timeline</h3>
                        <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm">
                          {result.execution_timeline.length} days predicted
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        {result.execution_timeline.map((entry, i) => (
                          <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border ${
                            entry.status === 'blocked' ? 'bg-orange-500/5 border-orange-500/30' :
                            entry.status === 'ready' ? 'bg-green-500/5 border-green-500/30' :
                            'bg-blue-500/5 border-blue-500/30'
                          }`}>
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${
                              entry.status === 'blocked' ? 'bg-gradient-to-r from-orange-500 to-red-500' :
                              entry.status === 'ready' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                              'bg-gradient-to-r from-blue-500 to-cyan-500'
                            }`}>
                              {entry.day}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-lg">{entry.task}</span>
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                  entry.priority === 'critical' ? 'bg-red-500/30 text-red-300' :
                                  entry.priority === 'high' ? 'bg-orange-500/30 text-orange-300' :
                                  'bg-slate-500/30 text-slate-300'
                                }`}>
                                  {entry.priority}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 text-sm text-slate-400 mt-1">
                                <span className="capitalize">{entry.owner}</span>
                                <span>•</span>
                                <span>{entry.date}</span>
                              </div>
                              {entry.action && (
                                <div className={`text-sm mt-1 font-medium ${
                                  entry.status === 'blocked' ? 'text-orange-400' :
                                  entry.status === 'ready' ? 'text-green-400' :
                                  'text-blue-400'
                                }`}>
                                  {entry.action}
                                </div>
                              )}
                            </div>
                            <div className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                              entry.status === 'blocked' ? 'bg-orange-500/20 text-orange-400' :
                              entry.status === 'ready' ? 'bg-green-500/20 text-green-400' :
                              'bg-blue-500/20 text-blue-400'
                            }`}>
                              {entry.status === 'blocked' ? '⏸ Blocked' :
                               entry.status === 'ready' ? '✓ Ready' : '▶ In Progress'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Original Goal Evaluation */}
                  <div className="glass rounded-3xl p-8">
                    <h3 className="text-xl font-bold mb-6">Goal Achievement</h3>
                    
                    <div className="p-6 rounded-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
                      <div className="text-sm text-slate-400 mb-2">Overall Goal Achievement</div>
                      <div className="flex items-center gap-4">
                        <div className={`text-5xl font-bold ${getConfidenceColor(result.goal_evaluation.score)}`}>
                          {Math.round(result.goal_evaluation.score * 100)}%
                        </div>
                        <div className="flex-1">
                          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${getConfidenceColor(result.goal_evaluation.score).replace('text-', 'bg-')}`}
                              style={{ width: `${result.goal_evaluation.score * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 mt-6">
                      <div className="p-6 rounded-xl bg-white/5">
                        <div className="flex items-center gap-2 mb-4">
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                          <h4 className="font-semibold">Suggestions</h4>
                        </div>
                        <ul className="space-y-2">
                          {result.goal_evaluation.suggestions.map((s, i) => (
                            <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                              <span className="text-green-400">•</span>
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-6 rounded-xl bg-white/5">
                        <div className="flex items-center gap-2 mb-4">
                          <Clock className="w-5 h-5 text-blue-400" />
                          <h4 className="font-semibold">Execution Info</h4>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Iterations</span>
                            <span>{result.metadata.iterations}</span>
                          </div>
                          {result.metadata.iterations > 1 && (
                            <div className="flex justify-between">
                              <span className="text-slate-400">Self-Correction</span>
                              <span className="text-green-400">✓ Active</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-slate-400">Tasks Generated</span>
                            <span>{result.metadata.total_tasks}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Disagreements</span>
                            <span>{result.disagreements.length}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Features */}
          {!showResults && (
            <div className="max-w-4xl mx-auto mt-16">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="glass rounded-2xl p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-blue-500/20 flex items-center justify-center">
                    <Target className="w-6 h-6 text-blue-400" />
                  </div>
                  <h4 className="font-semibold mb-2">Goal-Driven</h4>
                  <p className="text-sm text-slate-400">Set goals and let AI optimize for success</p>
                </div>
                <div className="glass rounded-2xl p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-orange-500/20 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-orange-400" />
                  </div>
                  <h4 className="font-semibold mb-2">Disagreement Detection</h4>
                  <p className="text-sm text-slate-400">Agents debate and resolve conflicts</p>
                </div>
                <div className="glass rounded-2xl p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-400" />
                  </div>
                  <h4 className="font-semibold mb-2">Confidence Scoring</h4>
                  <p className="text-sm text-slate-400">Know how confident AI is in each decision</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
