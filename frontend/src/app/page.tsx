'use client';

import Link from 'next/link';
import { 
  Sparkles, 
  Bot, 
  FileText, 
  Calendar, 
  AlertTriangle,
  Brain,
  ArrowRight,
  Zap,
  Shield,
  RefreshCw,
  CheckCircle2,
  Users,
  BarChart3,
  Clock
} from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0f172a] text-white">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-pink-500/5 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      <div className="relative z-10">
        {/* Navigation */}
        <nav className="border-b border-white/10 bg-black/30 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">TaskFlow AI</h1>
                  <p className="text-xs text-slate-400">Enterprise Task Intelligence</p>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-8">
                <Link href="/" className="text-sm text-slate-300 hover:text-white transition-colors">Home</Link>
                <Link href="/how-it-works" className="text-sm text-slate-300 hover:text-white transition-colors">How It Works</Link>
                <Link href="/agents" className="text-sm text-slate-300 hover:text-white transition-colors">AI Agents</Link>
                <Link href="/dashboard" className="text-sm text-slate-300 hover:text-white transition-colors">Dashboard</Link>
              </div>
              <Link 
                href="/try-it" 
                className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-medium text-sm hover:scale-105 transition-transform flex items-center gap-2"
              >
                Try Free <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-8">
              <Zap className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-blue-300">Powered by LangGraph + GPT-4</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">Meeting Notes</span>
              <br />
              <span className="text-white">→ Actionable Tasks</span>
            </h1>
            
            <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
              Transform chaotic meeting transcripts into structured task plans with our multi-agent AI pipeline. 
              Intelligent extraction, smart planning, and risk detection — all automated.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                href="/try-it" 
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold text-lg hover:scale-105 transition-transform flex items-center gap-2"
              >
                Start Free Trial <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                href="/how-it-works" 
                className="px-8 py-4 glass rounded-xl font-medium text-lg hover:bg-white/10 transition-all flex items-center gap-2"
              >
                See How It Works
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20">
            {[
              { label: 'Tasks Extracted', value: '10,000+', icon: CheckCircle2 },
              { label: 'Accuracy Rate', value: '94%', icon: BarChart3 },
              { label: 'Time Saved', value: '2.5hrs/meeting', icon: Clock },
              { label: 'Enterprise Clients', value: '50+', icon: Users },
            ].map((stat, index) => (
              <div key={index} className="glass rounded-2xl p-6 text-center">
                <stat.icon className="w-8 h-8 mx-auto mb-3 text-blue-400" />
                <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-slate-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Choose TaskFlow AI?</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Built for modern teams who value efficiency and accuracy
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Bot className="w-8 h-8" />,
                title: 'Multi-Agent Intelligence',
                desc: 'Four specialized AI agents work together to extract, plan, and optimize your tasks with human-like reasoning.'
              },
              {
                icon: <RefreshCw className="w-8 h-8" />,
                title: 'Self-Correction Loop',
                desc: 'The supervisor agent continuously evaluates and improves the output until quality thresholds are met.'
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: 'Full Audit Trail',
                desc: 'Every decision is logged with reasoning. Transparent AI you can trust and verify.'
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: 'Instant Processing',
                desc: 'From transcript to actionable tasks in seconds. No manual review needed.'
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: 'Smart Assignments',
                desc: 'AI assigns tasks to the right team members based on expertise and availability.'
              },
              {
                icon: <AlertTriangle className="w-8 h-8" />,
                title: 'Proactive Risk Detection',
                desc: 'Identify blockers and deadlines before they become problems.'
              },
            ].map((feature, index) => (
              <div key={index} className="glass rounded-2xl p-8 hover:bg-white/5 transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-blue-400 mb-5 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-slate-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works Preview */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="glass rounded-3xl p-12">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-bold mb-6">
                  How the <span className="gradient-text">AI Pipeline</span> Works
                </h2>
                <p className="text-slate-400 text-lg mb-8">
                  Our multi-agent system mimics how a human project manager would process meeting notes, 
                  but at scale and with consistent quality.
                </p>
                <Link 
                  href="/how-it-works" 
                  className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Deep dive into the workflow <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="space-y-4">
                {[
                  { step: '01', name: 'Parser Agent', desc: 'Extracts tasks from text' },
                  { step: '02', name: 'Planner Agent', desc: 'Assigns owners & deadlines' },
                  { step: '03', name: 'Monitor Agent', desc: 'Detects risks' },
                  { step: '04', name: 'Supervisor Agent', desc: 'Quality control loop' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center font-bold text-sm">
                      {item.step}
                    </div>
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-slate-400">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-7xl mx-auto px-6 py-20 text-center">
          <div className="glass rounded-3xl p-16 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10" />
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Ready to Transform Your <span className="gradient-text">Meetings?</span>
              </h2>
              <p className="text-slate-400 text-lg mb-10 max-w-2xl mx-auto">
                Join 50+ enterprise teams who have automated their task extraction process. 
                Start your free trial today.
              </p>
              <Link 
                href="/try-it" 
                className="inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold text-lg hover:scale-105 transition-transform"
              >
                Get Started Free <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 py-12">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-semibold">TaskFlow AI</span>
              </div>
              <div className="flex items-center gap-8 text-sm text-slate-400">
                <Link href="/" className="hover:text-white transition-colors">Home</Link>
                <Link href="/how-it-works" className="hover:text-white transition-colors">How It Works</Link>
                <Link href="/agents" className="hover:text-white transition-colors">AI Agents</Link>
                <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
                <Link href="/try-it" className="hover:text-white transition-colors">Try It</Link>
              </div>
              <div className="text-sm text-slate-500">
                © 2026 TaskFlow AI. Enterprise-grade AI.
              </div>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
