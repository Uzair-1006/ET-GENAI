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
  Download
} from 'lucide-react';
import { Task, Log, ProcessResponse, API_URL } from '@/lib/types';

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

const PRIORITY_COLORS: Record<string, string> = {
  high: 'bg-red-500/20 text-red-400 border-red-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  low: 'bg-green-500/20 text-green-400 border-green-500/30',
  critical: 'bg-red-600/20 text-red-300 border-red-600/30',
};

const SAMPLE_INPUTS = [
  "Team meeting notes: John will fix the login bug, Sarah needs to prepare the quarterly report for the client, DevOps team to deploy v2.0 next week",
  "Sprint planning: Alice will handle auth module refactor, Bob to fix performance issues in dashboard, team demo Friday, security audit by end of month",
  "Product sync: Need to update API documentation, mobile app needs testing, design team to create new landing page, budget review with finance team"
];

export default function TryIt() {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [currentAgent, setCurrentAgent] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'tasks' | 'logs'>('tasks');

  const processInput = async () => {
    if (!input.trim()) return;
    
    setIsProcessing(true);
    setError(null);
    setShowResults(false);
    setTasks([]);
    setLogs([]);
    setCurrentAgent(null);

    try {
      const response = await fetch(`${API_URL}/api/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      });

      if (!response.ok) {
        throw new Error('Failed to process input');
      }

      const data: ProcessResponse = await response.json();
      
      // Simulate agent animation
      const uniqueAgents = [...new Set(data.logs.map(l => l.agent))];
      for (const agent of uniqueAgents) {
        setCurrentAgent(agent);
        await new Promise(resolve => setTimeout(resolve, 600));
      }
      
      setCurrentAgent(null);
      setTasks(data.tasks);
      setLogs(data.logs);
      setShowResults(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  const loadSample = (index: number) => {
    setInput(SAMPLE_INPUTS[index]);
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
                <Link href="/" className="text-sm text-slate-300 hover:text-white transition-colors">Home</Link>
                <Link href="/how-it-works" className="text-sm text-slate-300 hover:text-white transition-colors">How It Works</Link>
                <Link href="/agents" className="text-sm text-slate-300 hover:text-white transition-colors">AI Agents</Link>
                <Link href="/dashboard" className="text-sm text-slate-300 hover:text-white transition-colors">Dashboard</Link>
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
          <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Try <span className="gradient-text">TaskFlow AI</span> Free
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Experience the power of multi-agent task extraction. Paste your meeting notes and watch AI do the work.
            </p>
          </div>

          {/* Agent Pipeline */}
          <div className="mb-12">
            <div className="flex items-center justify-center gap-4 flex-wrap">
              {['Parser', 'Planner', 'Monitor', 'Supervisor'].map((agent, index) => (
                <div key={agent} className="flex items-center gap-4">
                  <div className={`
                    px-6 py-3 rounded-2xl glass
                    ${currentAgent === agent ? `bg-gradient-to-r ${AGENT_COLORS[agent]} animate-pulse` : ''}
                    transition-all duration-300
                  `}>
                    <div className="flex items-center gap-2">
                      <div className={`
                        w-8 h-8 rounded-lg flex items-center justify-center
                        bg-gradient-to-r ${AGENT_COLORS[agent]}
                        ${currentAgent === agent ? 'animate-bounce' : ''}
                      `}>
                        {AGENT_ICONS[agent]}
                      </div>
                      <span className="font-medium">{agent}</span>
                      {currentAgent === agent && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                    </div>
                  </div>
                  {index < 3 && <ChevronRight className="w-5 h-5 text-slate-600" />}
                </div>
              ))}
            </div>
          </div>

          {/* Input Section */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="glass rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-medium text-slate-300">Meeting Transcript</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Zap className="w-4 h-4" />
                  <span>Powered by GPT-4</span>
                </div>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your meeting notes here..."
                className="w-full h-32 bg-black/30 border border-white/10 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition-all"
              />
              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => loadSample(0)}
                    className="px-3 py-1 text-xs glass rounded-lg hover:bg-white/10 transition-all"
                  >
                    Sample 1
                  </button>
                  <button
                    onClick={() => loadSample(1)}
                    className="px-3 py-1 text-xs glass rounded-lg hover:bg-white/10 transition-all"
                  >
                    Sample 2
                  </button>
                  <button
                    onClick={() => loadSample(2)}
                    className="px-3 py-1 text-xs glass rounded-lg hover:bg-white/10 transition-all"
                  >
                    Sample 3
                  </button>
                </div>
                <button
                  onClick={processInput}
                  disabled={isProcessing || !input.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-all"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Tasks
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="max-w-4xl mx-auto mb-8">
              <div className="glass rounded-xl p-4 border border-red-500/30 bg-red-500/10">
                <div className="flex items-center gap-2 text-red-400">
                  <AlertTriangle className="w-5 h-5" />
                  <span>{error}</span>
                </div>
              </div>
            </div>
          )}

          {/* Results Section */}
          {showResults && (
            <div className="max-w-6xl mx-auto animate-slide-up">
              {/* Tabs */}
              <div className="flex items-center gap-4 mb-8">
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                    activeTab === 'tasks' 
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600' 
                      : 'glass hover:bg-white/10'
                  }`}
                >
                  <Layers className="w-5 h-5" />
                  Tasks ({tasks.length})
                </button>
                <button
                  onClick={() => setActiveTab('logs')}
                  className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                    activeTab === 'logs' 
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600' 
                      : 'glass hover:bg-white/10'
                  }`}
                >
                  <Shield className="w-5 h-5" />
                  Decision Trail ({logs.length})
                </button>
              </div>

              {/* Tasks Tab */}
              {activeTab === 'tasks' && (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {tasks.map((task, index) => (
                    <div
                      key={task._id}
                      className="glass rounded-2xl p-6 hover:scale-[1.02] transition-all duration-300"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <h4 className="font-semibold text-lg pr-2">{task.title}</h4>
                        <span className={`px-3 py-1 rounded-full text-xs border ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium} flex-shrink-0`}>
                          {task.priority}
                        </span>
                      </div>
                      <div className="space-y-3 text-sm text-slate-400">
                        <div className="flex items-center gap-3">
                          <User className="w-4 h-4 text-slate-500" />
                          <span className="capitalize">{task.owner}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Calendar className="w-4 h-4 text-slate-500" />
                          <span>{formatDate(task.deadline)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-4 h-4 text-slate-500" />
                          <span className="capitalize">{task.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Logs Tab */}
              {activeTab === 'logs' && (
                <div className="space-y-3">
                  {logs.map((log, index) => (
                    <div
                      key={`${log._id}-${index}`}
                      className="glass rounded-xl p-5 hover:bg-white/5 transition-all"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-r ${AGENT_COLORS[log.agent] || 'from-gray-500 to-gray-600'}`}>
                          {AGENT_ICONS[log.agent] || <Bot className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                          <span className="font-medium text-lg">{log.agent}</span>
                          <span className="text-slate-500 ml-3">{log.action}</span>
                        </div>
                        <span className="text-xs text-slate-500">
                          {formatDate(log.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 pl-[52px] leading-relaxed">
                        {log.reason}
                      </p>
                    </div>
                  ))}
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
                    <Bot className="w-6 h-6 text-blue-400" />
                  </div>
                  <h4 className="font-semibold mb-2">4 AI Agents</h4>
                  <p className="text-sm text-slate-400">Parser, Planner, Monitor, and Supervisor working together</p>
                </div>
                <div className="glass rounded-2xl p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-purple-500/20 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-purple-400" />
                  </div>
                  <h4 className="font-semibold mb-2">Full Audit Trail</h4>
                  <p className="text-sm text-slate-400">Every decision logged with reasoning for transparency</p>
                </div>
                <div className="glass rounded-2xl p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <Zap className="w-6 h-6 text-green-400" />
                  </div>
                  <h4 className="font-semibold mb-2">Instant Results</h4>
                  <p className="text-sm text-slate-400">From transcript to tasks in seconds, not hours</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
