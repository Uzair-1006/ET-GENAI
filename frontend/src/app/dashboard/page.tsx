'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  Bot,
  FileText,
  Calendar,
  AlertTriangle,
  Brain,
  CheckCircle2,
  Clock,
  Users,
  TrendingUp,
  Activity,
  RefreshCw
} from 'lucide-react';
import { Task, Log, API_URL } from '@/lib/types';

const AGENT_COLORS: Record<string, string> = {
  Parser: 'from-blue-500 to-cyan-500',
  Planner: 'from-purple-500 to-pink-500',
  Monitor: 'from-orange-500 to-red-500',
  Supervisor: 'from-green-500 to-emerald-500',
};

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [tasksRes, logsRes] = await Promise.all([
        fetch(`${API_URL}/api/tasks`),
        fetch(`${API_URL}/api/logs`)
      ]);
      
      if (tasksRes.ok && logsRes.ok) {
        const tasksData = await tasksRes.json();
        const logsData = await logsRes.json();
        setTasks(tasksData);
        setLogs(logsData);
      } else {
        setError('Backend not connected. Please ensure the server is running.');
      }
    } catch (err) {
      setError('Backend not connected. Please ensure the server is running on port 8000.');
    } finally {
      setLoading(false);
    }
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

  const getAgentStats = () => {
    const stats: Record<string, number> = {};
    logs.forEach(log => {
      stats[log.agent] = (stats[log.agent] || 0) + 1;
    });
    return stats;
  };

  const agentStats = getAgentStats();

  const getPriorityCount = (priority: string) => {
    return tasks.filter(t => t.priority === priority).length;
  };

  return (
    <main className="min-h-screen bg-[#0f172a] text-white">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-green-500/10 rounded-full blur-3xl animate-pulse" />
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
                <Link href="/dashboard" className="text-sm text-white font-medium">Dashboard</Link>
              </div>
              <Link 
                href="/try-it" 
                className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-medium text-sm hover:scale-105 transition-transform flex items-center gap-2"
              >
                Try It <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </nav>

        {/* Content */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          
          <div className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="text-slate-400">Monitor your AI agent activity and task pipeline</p>
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="px-4 py-2 glass rounded-lg flex items-center gap-2 hover:bg-white/10 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <RefreshCw className="w-12 h-12 animate-spin text-blue-400 mx-auto mb-4" />
                <p className="text-slate-400">Loading dashboard data...</p>
              </div>
            </div>
          ) : error ? (
            <div className="glass rounded-3xl p-12 text-center">
              <AlertTriangle className="w-16 h-16 text-yellow-400 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-4">Backend Not Connected</h2>
              <p className="text-slate-400 mb-6 max-w-md mx-auto">{error}</p>
              <div className="p-6 rounded-xl bg-black/30 max-w-md mx-auto">
                <h3 className="font-medium mb-3">Quick Setup:</h3>
                <ol className="text-sm text-slate-400 text-left space-y-2">
                  <li>1. Start MongoDB: <code className="text-blue-400">docker run -d -p 27017:27017 mongo</code></li>
                  <li>2. Start Backend: <code className="text-blue-400">cd backend && python main.py</code></li>
                  <li>3. Refresh this page</li>
                </ol>
              </div>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                <div className="glass rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <span className="text-slate-400 text-sm">Total Tasks</span>
                  </div>
                  <div className="text-4xl font-bold">{tasks.length}</div>
                </div>
                <div className="glass rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <Activity className="w-5 h-5 text-purple-400" />
                    </div>
                    <span className="text-slate-400 text-sm">Total Logs</span>
                  </div>
                  <div className="text-4xl font-bold">{logs.length}</div>
                </div>
                <div className="glass rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-red-400" />
                    </div>
                    <span className="text-slate-400 text-sm">High Priority</span>
                  </div>
                  <div className="text-4xl font-bold">{getPriorityCount('high')}</div>
                </div>
                <div className="glass rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    </div>
                    <span className="text-slate-400 text-sm">Completed</span>
                  </div>
                  <div className="text-4xl font-bold">{tasks.filter(t => t.status === 'completed').length}</div>
                </div>
              </div>

              {/* Agent Activity */}
              <div className="glass rounded-3xl p-8 mb-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Bot className="w-6 h-6 text-blue-400" />
                  Agent Activity
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['Parser', 'Planner', 'Monitor', 'Supervisor'].map(agent => (
                    <div key={agent} className="p-4 rounded-xl bg-white/5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${AGENT_COLORS[agent]} flex items-center justify-center`}>
                          {agent === 'Parser' && <FileText className="w-4 h-4 text-white" />}
                          {agent === 'Planner' && <Calendar className="w-4 h-4 text-white" />}
                          {agent === 'Monitor' && <AlertTriangle className="w-4 h-4 text-white" />}
                          {agent === 'Supervisor' && <Brain className="w-4 h-4 text-white" />}
                        </div>
                        <span className="font-medium">{agent}</span>
                      </div>
                      <div className="text-3xl font-bold gradient-text">
                        {agentStats[agent] || 0}
                      </div>
                      <div className="text-xs text-slate-400">executions</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                {/* Recent Tasks */}
                <div className="glass rounded-3xl p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                      <FileText className="w-6 h-6 text-purple-400" />
                      Recent Tasks
                    </h2>
                    <Link href="/try-it" className="text-sm text-blue-400 hover:text-blue-300">
                      Generate more →
                    </Link>
                  </div>
                  {tasks.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No tasks yet. Try the demo!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tasks.slice(0, 5).map((task) => (
                        <div key={task._id} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium truncate pr-4">{task.title}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              task.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                              task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-green-500/20 text-green-400'
                            }`}>
                              {task.priority}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-slate-400">
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {task.owner}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDate(task.deadline)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Activity */}
                <div className="glass rounded-3xl p-8">
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    <Clock className="w-6 h-6 text-green-400" />
                    Recent Activity
                  </h2>
                  {logs.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No activity yet. Try the demo!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {logs.slice(0, 6).map((log, index) => (
                        <div key={`${log._id}-${index}`} className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${AGENT_COLORS[log.agent]} flex items-center justify-center flex-shrink-0`}>
                            {log.agent === 'Parser' && <FileText className="w-4 h-4 text-white" />}
                            {log.agent === 'Planner' && <Calendar className="w-4 h-4 text-white" />}
                            {log.agent === 'Monitor' && <AlertTriangle className="w-4 h-4 text-white" />}
                            {log.agent === 'Supervisor' && <Brain className="w-4 h-4 text-white" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-sm">{log.agent}</span>
                              <span className="text-xs text-slate-500">{formatDate(log.timestamp)}</span>
                            </div>
                            <p className="text-xs text-slate-400 truncate">{log.action}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-8 glass rounded-3xl p-8">
                <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  <Link 
                    href="/try-it" 
                    className="p-6 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/20 hover:border-blue-500/40 transition-all group"
                  >
                    <TrendingUp className="w-8 h-8 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold mb-1">Try the Demo</h3>
                    <p className="text-sm text-slate-400">Generate new tasks from meeting notes</p>
                  </Link>
                  <Link 
                    href="/how-it-works" 
                    className="p-6 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/20 hover:border-purple-500/40 transition-all group"
                  >
                    <Brain className="w-8 h-8 text-purple-400 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold mb-1">Learn How It Works</h3>
                    <p className="text-sm text-slate-400">Understand the AI pipeline</p>
                  </Link>
                  <Link 
                    href="/agents" 
                    className="p-6 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/20 hover:border-green-500/40 transition-all group"
                  >
                    <Bot className="w-8 h-8 text-green-400 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold mb-1">Meet the Agents</h3>
                    <p className="text-sm text-slate-400">Explore each AI agent's capabilities</p>
                  </Link>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
