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
  CheckCircle2,
  RefreshCw,
  Users,
  Clock
} from 'lucide-react';

export default function HowItWorks() {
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
                <Link href="/how-it-works" className="text-sm text-white font-medium">How It Works</Link>
                <Link href="/agents" className="text-sm text-slate-300 hover:text-white transition-colors">AI Agents</Link>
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
            How the <span className="gradient-text">AI Pipeline</span> Works
          </h1>
          <p className="text-xl text-slate-400 max-w-3xl mb-16">
            Our multi-agent system mimics how a skilled project manager processes meeting notes — 
            but works 24/7 with consistent quality and zero fatigue.
          </p>

          {/* Flow Diagram */}
          <div className="glass rounded-3xl p-8 mb-16">
            <h2 className="text-2xl font-bold mb-8 text-center">The Processing Pipeline</h2>
            <div className="flex flex-wrap justify-center items-center gap-4">
              {[
                { name: 'Input', icon: FileText, color: 'from-gray-500 to-gray-600' },
                { name: 'Parser', icon: FileText, color: 'from-blue-500 to-cyan-500' },
                { name: 'Planner', icon: Calendar, color: 'from-purple-500 to-pink-500' },
                { name: 'Monitor', icon: AlertTriangle, color: 'from-orange-500 to-red-500' },
                { name: 'Supervisor', icon: Brain, color: 'from-green-500 to-emerald-500' },
                { name: 'Output', icon: CheckCircle2, color: 'from-blue-500 to-purple-500' },
              ].map((step, index) => (
                <div key={step.name} className="flex items-center gap-4">
                  <div className={`
                    px-6 py-4 rounded-2xl glass flex items-center gap-3
                    bg-gradient-to-r ${step.color} bg-opacity-10
                  `}>
                    <step.icon className="w-6 h-6" />
                    <span className="font-medium">{step.name}</span>
                  </div>
                  {index < 5 && <ArrowRight className="w-6 h-6 text-slate-500 hidden md:block" />}
                </div>
              ))}
            </div>
          </div>

          {/* Step by Step */}
          <div className="space-y-8">
            {[
              {
                step: '01',
                name: 'Input Reception',
                icon: FileText,
                color: 'from-gray-500 to-gray-600',
                title: 'Meeting Transcript Arrives',
                desc: 'The system receives raw text input — meeting notes, voice transcripts, or task descriptions. No specific format required.',
                details: [
                  'Accepts plain text, markdown, or structured formats',
                  'Handles multiple languages',
                  'Processes inputs from 10 words to 10,000+ characters',
                  'No preprocessing needed — AI handles the messy input'
                ]
              },
              {
                step: '02',
                name: 'Parser Agent',
                icon: FileText,
                color: 'from-blue-500 to-cyan-500',
                title: 'Task Extraction',
                desc: 'The Parser Agent uses LLM reasoning to identify actionable items from the input text. It distinguishes between actual tasks and context/background information.',
                details: [
                  'Extracts task titles and descriptions',
                  'Identifies mentioned team members',
                  'Recognizes urgency cues ("urgent", "ASAP", "when possible")',
                  'Falls back to rule-based parsing if LLM fails'
                ]
              },
              {
                step: '03',
                name: 'Planner Agent',
                icon: Calendar,
                color: 'from-purple-500 to-pink-500',
                title: 'Smart Assignment',
                desc: 'The Planner Agent analyzes each task and assigns appropriate owners, priorities, and deadlines based on context and best practices.',
                details: [
                  'Assigns priority levels (low/medium/high/critical)',
                  'Estimates deadlines based on task complexity',
                  'Suggests owner types (dev/manager/analyst)',
                  'Considers task dependencies and urgency'
                ]
              },
              {
                step: '04',
                name: 'Monitor Agent',
                icon: AlertTriangle,
                color: 'from-orange-500 to-red-500',
                title: 'Risk Detection',
                desc: 'The Monitor Agent evaluates the planned tasks for potential risks, conflicts, and bottlenecks. It suggests preventive actions.',
                details: [
                  'Detects overdue or at-risk deadlines',
                  'Identifies resource conflicts',
                  'Suggests mitigation strategies',
                  'Highlights critical path items'
                ]
              },
              {
                step: '05',
                name: 'Supervisor Agent',
                icon: Brain,
                color: 'from-green-500 to-emerald-500',
                title: 'Quality Control Loop',
                desc: 'The Supervisor Agent evaluates the overall workflow quality. If improvements are needed, it triggers a self-correction loop by sending the workflow back to the Planner.',
                details: [
                  'Evaluates task completeness and coherence',
                  'Decides if replanning is needed',
                  'Iterates up to 2 times for quality improvement',
                  'Prevents infinite loops with max_iterations cap'
                ]
              },
              {
                step: '06',
                name: 'Output Delivery',
                icon: CheckCircle2,
                color: 'from-blue-500 to-purple-500',
                title: 'Structured Results',
                desc: 'Final tasks are returned with full metadata and an audit trail of all agent decisions for complete transparency.',
                details: [
                  'Structured JSON with all task details',
                  'Complete decision logs with reasoning',
                  'Ready for integration with project management tools',
                  'Exportable for reporting and analytics'
                ]
              },
            ].map((item) => (
              <div key={item.step} className="glass rounded-3xl p-8">
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="lg:w-1/3">
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${item.color} flex items-center justify-center font-bold`}>
                        {item.step}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${item.color} flex items-center justify-center`}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        <span className="font-semibold">{item.name}</span>
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                    <p className="text-slate-400">{item.desc}</p>
                  </div>
                  <div className="lg:w-2/3">
                    <h4 className="font-medium mb-4 text-slate-300">Key Capabilities:</h4>
                    <ul className="space-y-3">
                      {item.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-slate-300">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Self-Correction Loop Explanation */}
          <div className="mt-16 glass rounded-3xl p-8 border-2 border-purple-500/30">
            <div className="flex items-center gap-3 mb-6">
              <RefreshCw className="w-8 h-8 text-purple-400" />
              <h3 className="text-2xl font-bold">The Self-Correction Loop</h3>
            </div>
            <p className="text-slate-400 mb-6">
              Unlike simple LLM applications, our system includes a feedback loop. The Supervisor Agent evaluates 
              the output quality and can trigger a replan if improvements are needed.
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-4 rounded-xl bg-white/5">
                <Users className="w-6 h-6 text-purple-400 mb-3" />
                <h4 className="font-medium mb-2">Supervisor Evaluation</h4>
                <p className="text-sm text-slate-400">Reviews task quality, completeness, and coherence</p>
              </div>
              <div className="p-4 rounded-xl bg-white/5">
                <Clock className="w-6 h-6 text-purple-400 mb-3" />
                <h4 className="font-medium mb-2">Iteration Control</h4>
                <p className="text-sm text-slate-400">Max 2 iterations prevent infinite loops while ensuring quality</p>
              </div>
              <div className="p-4 rounded-xl bg-white/5">
                <CheckCircle2 className="w-6 h-6 text-purple-400 mb-3" />
                <h4 className="font-medium mb-2">Quality Output</h4>
                <p className="text-sm text-slate-400">Each iteration improves the plan until satisfactory</p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-16 text-center">
            <h3 className="text-3xl font-bold mb-6">Ready to See It In Action?</h3>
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
