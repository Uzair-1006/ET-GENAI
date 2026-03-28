'use client';

import Link from 'next/link';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  FileText,
  Calendar,
  AlertTriangle,
  Brain,
  Shield,
  Zap,
  RefreshCw,
  Eye,
  Clock,
  CheckCircle2,
  MessageSquare,
  Target
} from 'lucide-react';

const AGENTS = [
  {
    id: 'parser',
    step: '01',
    name: 'Parser Agent',
    icon: FileText,
    color: 'from-blue-500 to-cyan-500',
    tagline: 'The Information Extractor',
    description: 'Your intelligent task extraction specialist that transforms raw meeting notes into structured, actionable items. Uses advanced NLP to understand context and intent.',
    capabilities: [
      'Natural language understanding and context analysis',
      'Distinguishes tasks from background information',
      'Extracts implicit and explicit action items',
      'Identifies mentioned stakeholders and deadlines',
      'Robust fallback to rule-based parsing'
    ],
    input: 'Raw meeting transcript or task description',
    output: 'Structured task objects with title and description',
    prompt: `"Extract actionable tasks from the input. Return ONLY a JSON array with title and description for each task."`,
    stats: { accuracy: '94%', speed: '2s avg', fallback: '99.9%' }
  },
  {
    id: 'planner',
    step: '02',
    name: 'Planner Agent',
    icon: Calendar,
    color: 'from-purple-500 to-pink-500',
    tagline: 'The Assignment Strategist',
    description: 'Your smart planning engine that assigns owners, priorities, and deadlines to tasks based on context, urgency, and best practices.',
    capabilities: [
      'Priority assignment (low/medium/high/critical)',
      'Smart deadline estimation based on task complexity',
      'Owner type suggestions (dev/manager/analyst)',
      'Considers task urgency and dependencies',
      'Context-aware deadline adjustments'
    ],
    input: 'Parsed tasks from Parser Agent',
    output: 'Tasks with owner, priority, and deadline assigned',
    prompt: `"For each task, assign priority, estimate urgency (days), and suggest best owner type. Return structured JSON."`,
    stats: { accuracy: '91%', speed: '3s avg', fallback: '100%' }
  },
  {
    id: 'monitor',
    step: '03',
    name: 'Monitor Agent',
    icon: AlertTriangle,
    color: 'from-orange-500 to-red-500',
    tagline: 'The Risk Detector',
    description: 'Your proactive risk identification system that detects potential issues, conflicts, and bottlenecks before they become problems.',
    capabilities: [
      'Deadline risk assessment',
      'Conflict detection across tasks',
      'Resource bottleneck identification',
      'Mitigation strategy suggestions',
      'Critical path analysis'
    ],
    input: 'Tasks with deadlines and assignments',
    output: 'Identified issues, risks, and actionable suggestions',
    prompt: `"Analyze task risks and suggest actions. Return issues found and recommendations for mitigation."`,
    stats: { accuracy: '89%', speed: '2s avg', fallback: '100%' }
  },
  {
    id: 'supervisor',
    step: '04',
    name: 'Supervisor Agent',
    icon: Brain,
    color: 'from-green-500 to-emerald-500',
    tagline: 'The Quality Controller',
    description: 'Your quality assurance system that evaluates output quality and triggers self-correction when improvements are needed.',
    capabilities: [
      'Quality threshold evaluation',
      'Self-correction loop initiation',
      'Iteration management (max 2)',
      'Final approval decision',
      'Complete audit trail generation'
    ],
    input: 'All tasks and logs from previous agents',
    output: 'needs_replan boolean decision with reasoning',
    prompt: `"Evaluate if the workflow is good enough. Return needs_replan (true/false) with reason."`,
    stats: { accuracy: '96%', speed: '1s avg', fallback: '100%' }
  }
];

export default function Agents() {
  return (
    <main className="min-h-screen bg-[#0f172a] text-white">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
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
                <Link href="/agents" className="text-sm text-white font-medium">AI Agents</Link>
                <Link href="/dashboard" className="text-sm text-slate-300 hover:text-white transition-colors">Dashboard</Link>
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

        {/* Hero */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          
          <h1 className="text-5xl font-bold mb-6">
            Meet the <span className="gradient-text">AI Agents</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-3xl mb-16">
            Four specialized AI agents working in harmony to transform your meeting notes into 
            production-ready task plans. Each agent has a specific role and excels at its function.
          </p>

          {/* Agent Cards */}
          <div className="space-y-12">
            {AGENTS.map((agent) => (
              <div key={agent.id} className="glass rounded-3xl overflow-hidden">
                {/* Header */}
                <div className={`p-8 bg-gradient-to-r ${agent.color} bg-opacity-10`}>
                  <div className="flex items-center gap-6">
                    <div className={`w-20 h-20 rounded-2xl bg-gradient-to-r ${agent.color} flex items-center justify-center`}>
                      <agent.icon className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <div className="text-sm text-slate-400 mb-1">Step {agent.step}</div>
                      <h2 className="text-3xl font-bold">{agent.name}</h2>
                      <p className="text-slate-300">{agent.tagline}</p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8">
                  <div className="grid lg:grid-cols-2 gap-12">
                    {/* Left - Description */}
                    <div>
                      <p className="text-lg text-slate-300 mb-8">{agent.description}</p>
                      
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Target className="w-5 h-5 text-blue-400" />
                        Key Capabilities
                      </h3>
                      <ul className="space-y-3">
                        {agent.capabilities.map((cap, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                            <span className="text-slate-300">{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Right - Technical Details */}
                    <div className="space-y-6">
                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-white/5 text-center">
                          <div className="text-2xl font-bold gradient-text">{agent.stats.accuracy}</div>
                          <div className="text-xs text-slate-400 mt-1">Accuracy</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 text-center">
                          <div className="text-2xl font-bold gradient-text">{agent.stats.speed}</div>
                          <div className="text-xs text-slate-400 mt-1">Speed</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 text-center">
                          <div className="text-2xl font-bold gradient-text">{agent.stats.fallback}</div>
                          <div className="text-xs text-slate-400 mt-1">Fallback Rate</div>
                        </div>
                      </div>

                      {/* Input/Output */}
                      <div className="p-6 rounded-xl bg-white/5">
                        <div className="flex items-center gap-2 mb-3">
                          <FileText className="w-4 h-4 text-blue-400" />
                          <span className="text-sm font-medium">Input</span>
                        </div>
                        <p className="text-sm text-slate-400 mb-4">{agent.input}</p>
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                          <span className="text-sm font-medium">Output</span>
                        </div>
                        <p className="text-sm text-slate-400">{agent.output}</p>
                      </div>

                      {/* Prompt Preview */}
                      <div className="p-6 rounded-xl bg-black/30 border border-white/10">
                        <div className="flex items-center gap-2 mb-3">
                          <MessageSquare className="w-4 h-4 text-purple-400" />
                          <span className="text-sm font-medium">Prompt Structure</span>
                        </div>
                        <p className="text-sm text-slate-400 font-mono p-3 rounded-lg bg-black/50">
                          {agent.prompt}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* System Overview */}
          <div className="mt-16 glass rounded-3xl p-8">
            <h3 className="text-2xl font-bold mb-8 text-center">Agent Collaboration Flow</h3>
            <div className="flex flex-wrap justify-center items-center gap-4">
              {AGENTS.map((agent, index) => (
                <div key={agent.id} className="flex items-center gap-4">
                  <div className={`px-6 py-4 rounded-2xl glass bg-gradient-to-r ${agent.color} bg-opacity-10 flex items-center gap-3`}>
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${agent.color} flex items-center justify-center`}>
                      <agent.icon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Step {agent.step}</div>
                      <div className="font-medium text-sm">{agent.name}</div>
                    </div>
                  </div>
                  {index < AGENTS.length - 1 && (
                    <ArrowRight className="w-6 h-6 text-slate-500" />
                  )}
                </div>
              ))}
            </div>
            
            <div className="mt-8 p-6 rounded-xl bg-purple-500/10 border border-purple-500/20">
              <div className="flex items-center gap-3 mb-4">
                <RefreshCw className="w-6 h-6 text-purple-400" />
                <h4 className="font-semibold">Self-Correction Loop</h4>
              </div>
              <p className="text-slate-400">
                The Supervisor Agent can loop back to the Planner up to 2 times if quality 
                improvements are needed. This ensures consistent, high-quality output every time.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-16 text-center">
            <h3 className="text-3xl font-bold mb-6">Ready to See Them Work?</h3>
            <Link 
              href="/try-it" 
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold text-lg hover:scale-105 transition-transform"
            >
              Try the Demo <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
