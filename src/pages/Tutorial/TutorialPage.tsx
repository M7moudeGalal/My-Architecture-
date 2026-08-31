import { useState, useRef } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Bot,
  Boxes,
  Layers,
  Cpu,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Zap,
  Cloud,
  Database,
  Code2,
  Download,
  Lightbulb,
  Sliders,
  FileCheck,
  Check,
  Copy,
  MousePointer,
  Workflow,
  FileCode,
  Activity,
  ChevronDown,
  Terminal,
  Compass,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AnimatedGrid } from '@/components/layout/AnimatedGrid';
import { useToastStore } from '@/store/toastStore';

interface Chapter {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: typeof Sparkles;
  badge: string;
}

const CHAPTERS: Chapter[] = [
  {
    id: 'modes',
    number: '01',
    title: 'Three Ways to Build Systems',
    description: 'Choose between Geno AI natural prompts, Step-by-Step Wizard, or Freeform Canvas.',
    icon: Workflow,
    badge: 'Core Workflows',
  },
  {
    id: 'geno-ai',
    number: '02',
    title: 'Geno AI Prompt Studio',
    description: 'Synthesize production-ready multi-tier architectures from natural language.',
    icon: Sparkles,
    badge: 'AI Engine',
  },
  {
    id: 'canvas',
    number: '03',
    title: 'The Freeform Visual Canvas',
    description: 'Drag & drop microservices, databases, queues, and wire them with protocol tags.',
    icon: Boxes,
    badge: 'Interactive Workspace',
  },
  {
    id: 'scoring',
    number: '04',
    title: 'Quantified Scoring & ADRs',
    description: 'Understand the 5-pillar radar metric and automated Architectural Decision Records.',
    icon: Cpu,
    badge: 'Decision Intelligence',
  },
  {
    id: 'copilot',
    number: '05',
    title: 'Geno AI Live Chat Copilot',
    description: 'Mutate topologies dynamically via conversational instructions and RFC reviews.',
    icon: Bot,
    badge: 'State Grounding',
  },
  {
    id: 'exports',
    number: '06',
    title: 'Exporting Production Artifacts',
    description: 'Generate Terraform HCL, Docker Compose, PlantUML diagrams, and Vector PDFs.',
    icon: Download,
    badge: 'Production Delivery',
  },
  {
    id: 'shortcuts',
    number: '07',
    title: 'Keyboard Shortcuts & Pro Tips',
    description: 'Accelerate your workflow with hotkeys, quick-add palletes, and cloud templates.',
    icon: Terminal,
    badge: 'Productivity',
  },
  {
    id: 'faq',
    number: '08',
    title: 'Frequently Asked Questions',
    description: 'Answers to common questions about cloud compatibility, scaling, and security.',
    icon: Lightbulb,
    badge: 'Knowledge Base',
  },
];

interface WorkflowDemoTab {
  id: string;
  name: string;
  icon: typeof Sparkles;
  title: string;
  summary: string;
  badge: string;
  color: string;
  steps: {
    step: string;
    description: string;
    highlight: string;
  }[];
  promptSnippet?: string;
  route: string;
  btnText: string;
}

const WORKFLOW_DEMOS: WorkflowDemoTab[] = [
  {
    id: 'geno',
    name: 'Geno AI Prompt',
    icon: Sparkles,
    title: 'Natural Language to Distributed Architecture',
    summary:
      'The fastest way to design software. Describe your business requirements in plain English, and Geno AI infers the optimal architecture style, primary datastores, cloud services, and protocol connections.',
    badge: 'Fastest (10 Seconds)',
    color: 'from-accent-500 to-cyan-500',
    route: '/geno-ai',
    btnText: 'Open Geno AI Studio',
    promptSnippet:
      'Design an enterprise AI Copilot with FastAPI, LangChain, Pinecone vector embeddings search, OpenAI streaming tokens (SSE), and PostgreSQL user workspace.',
    steps: [
      {
        step: '1. Enter Requirements',
        description: 'Type your domain, scale expectations, or specific technologies into the ChatGPT-style prompt bar.',
        highlight: 'e.g. "Build a sub-millisecond crypto order matching exchange with Rust & Kafka"',
      },
      {
        step: '2. Autonomous Synthesis',
        description: 'Geno AI analyzes requirements, determines cloud mapping, and builds an interconnected ReactFlow topology.',
        highlight: 'Automatic Multi-AZ failover and edge cache injection',
      },
      {
        step: '3. Instant Evaluation & Export',
        description: 'Inspect the generated ADRs, review the quantified radar score, or download Terraform / Docker Compose.',
        highlight: 'Production-ready code & decision records ready in 1 click',
      },
    ],
  },
  {
    id: 'wizard',
    name: 'Wizard Configurator',
    icon: Sliders,
    title: 'Step-by-Step Guided System Architect',
    summary:
      'Ideal for systematic architectural planning. The 8-step wizard walks you through project domain, scale metrics, architecture pattern, database strategies, cloud providers, protocols, and engineering priorities.',
    badge: 'Systematic & Guided',
    color: 'from-blue-500 to-indigo-600',
    route: '/create',
    btnText: 'Launch Wizard Configurator',
    steps: [
      {
        step: '1. Domain & Scale',
        description: 'Select project archetype (SaaS, Fintech, E-Commerce, IoT) and anticipated throughput/concurrency.',
        highlight: '10K to 1M+ active users with automatic database recommendations',
      },
      {
        step: '2. Pattern & Infrastructure',
        description: 'Select architecture style (Clean Architecture, Event-Driven, Microservices, RAG Pipeline) and cloud provider (AWS, Azure, GCP, Cloudflare).',
        highlight: 'Automated compatibility validation prevents invalid stack combinations',
      },
      {
        step: '3. Priorities & Review',
        description: 'Rank scalability, security, cost efficiency, and maintainability to generate a tailored tradeoff scoring matrix.',
        highlight: 'Live radar score updates based on your architectural tradeoffs',
      },
    ],
  },
  {
    id: 'canvas',
    name: 'Freeform Workspace',
    icon: Boxes,
    title: 'Infinite Visual Architecture Canvas',
    summary:
      'A powerful drag-and-drop studio for architects who want full manual control. Place custom nodes, connect wires with protocol tags (REST, gRPC, WebSocket, Kafka), organize cloud regions, and trigger live AI architecture audits.',
    badge: 'Maximum Flexibility',
    color: 'from-emerald-400 to-teal-600',
    route: '/free-workspace',
    btnText: 'Open Free Workspace',
    steps: [
      {
        step: '1. Drag & Drop Components',
        description: 'Pick from 20+ specialized components: API Gateways, Edge Workers, Microservices, PostgreSQL, Redis, Kafka, S3, and Monitoring.',
        highlight: 'Categorized node library with instant drag-and-drop placement',
      },
      {
        step: '2. Wire Connections with Protocols',
        description: 'Drag connection handles between nodes. Assign protocol metadata (HTTPS, gRPC, Event Stream) and flow direction.',
        highlight: 'SmoothStep & Bezier wiring with protocol badge overlays',
      },
      {
        step: '3. Run Live Geno AI Audit',
        description: 'Click "Analyze Architecture with Geno AI" to scan your canvas for single points of failure, missing caches, or unencrypted endpoints.',
        highlight: 'Non-destructive AI review drawer with actionable recommendations',
      },
    ],
  },
];

const PRO_TIPS = [
  {
    icon: Lightbulb,
    title: 'Be Specific with Non-Functional Requirements',
    desc: 'When prompting Geno AI, mentioning scale (e.g. "500k req/sec") or compliance (e.g. "HIPAA-compliant" or "SOC2") automatically configures encrypted data stores, multi-AZ clusters, and audit log brokers.',
  },
  {
    icon: Bot,
    title: 'Use the Copilot for Fast Iterations',
    desc: 'In the Architecture View, open the Geno AI Copilot chat to apply targeted changes like "Add a Redis cache before the user service" or "Switch database from MongoDB to CockroachDB".',
  },
  {
    icon: ShieldCheck,
    title: 'Check the Validation Engine Flags',
    desc: 'Red and orange warning badges on the canvas highlight potential single points of failure or synchronous bottleneck connections. Click them to view automated remediation steps.',
  },
  {
    icon: FileCode,
    title: 'One-Click Terraform Infrastructure',
    desc: 'Export the complete Terraform code to provision the identical VPC, subnets, Kubernetes clusters, managed databases, and IAM policies on your chosen cloud provider.',
  },
];

const FAQS = [
  {
    q: 'What is My Architecture & Geno AI?',
    a: 'My Architecture is an AI-powered system design platform created by Mahmoud Galal. It allows software engineers, engineering managers, and technical leads to design, validate, score, and export distributed software architectures before writing code.',
  },
  {
    q: 'How does Geno AI generate architectures from natural language?',
    a: 'Geno AI parses your prompt for key domain patterns, scale indicators, datastore requirements, and communication styles. It maps them against canonical architectural blueprints and decision models to synthesize an interconnected graph with nodes, edges, ADRs, and quantified radar metrics.',
  },
  {
    q: 'Can I customize the generated architecture?',
    a: 'Yes, completely! You can interactively modify node properties, drag components on the canvas, connect new protocol wires, or chat with the Geno AI Copilot to make surgical modifications in real time.',
  },
  {
    q: 'What formats can I export my architecture to?',
    a: 'You can export to Terraform Infrastructure-as-Code (HCL), Docker Compose YAML for local testing, Markdown Architectural Decision Records (ADRs), PlantUML / Mermaid diagrams, and high-resolution PNG / PDF blueprints.',
  },
  {
    q: 'How is the Architecture Score calculated?',
    a: 'The Architecture Score evaluates 5 core dimensions: Scalability (throughput and horizontal elasticity), Security (IAM boundaries and encryption), Performance (latency and async patterns), Reliability (fault tolerance and multi-AZ redundancy), and Cost Efficiency (serverless vs dedicated provisioning).',
  },
  {
    q: 'Does it support multi-cloud deployments?',
    a: 'Yes. My Architecture supports AWS, Google Cloud Platform (GCP), Microsoft Azure, and Cloudflare Workers Edge ecosystems with native managed service bindings.',
  },
];

export function TutorialPage() {
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);

  const [activeWorkflowTab, setActiveWorkflowTab] = useState<string>('geno');
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeSection, setActiveSection] = useState<string>('modes');

  // Scroll Progress Bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(true);
    addToast('success', 'Example prompt copied to clipboard!');
    setTimeout(() => setCopiedSnippet(false), 2500);
  };

  const scrollToChapter = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  const selectedWorkflow = WORKFLOW_DEMOS.find((w) => w.id === activeWorkflowTab) || WORKFLOW_DEMOS[0];

  return (
    <div className="relative min-h-screen bg-surface px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-500 via-cyan-400 to-blue-500 origin-left z-50 shadow-[0_0_12px_rgba(6,182,212,0.6)]"
        style={{ scaleX }}
      />

      <AnimatedGrid />

      <div className="relative mx-auto max-w-[1400px]">
        {/* Hero Section */}
        <div className="mb-14 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-accent-500/40 bg-accent-500/10 px-4 py-1.5 text-xs font-bold text-accent-500 shadow-[0_0_20px_rgba(6,182,212,0.25)]"
          >
            <BookOpen size={16} className="text-accent-400 animate-pulse" />
            <span>INTERACTIVE USER GUIDE & ARCHITECTURE HANDBOOK</span>
            <span className="rounded bg-accent-500 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
              v2.0
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-5 text-3xl font-extrabold tracking-tight text-content-primary sm:text-5xl lg:text-6xl"
          >
            Master My Architecture <br className="hidden sm:inline" />
            <span className="accent-gradient">& Geno AI System Design.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-content-secondary sm:text-base lg:text-lg"
          >
            A comprehensive, step-by-step walkthrough of how to turn high-level software requirements into validated,
            scored, and exportable cloud distributed architectures in seconds.
          </motion.p>

          {/* Quick Metrics Bar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap justify-center gap-3 sm:gap-4"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface-elevated/80 px-4 py-2 text-xs font-medium text-content-secondary shadow-sm">
              <Sparkles size={14} className="text-accent-500" />
              <span>3 Creation Modes</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface-elevated/80 px-4 py-2 text-xs font-medium text-content-secondary shadow-sm">
              <Cpu size={14} className="text-cyan-400" />
              <span>Automated ADRs & Scoring</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface-elevated/80 px-4 py-2 text-xs font-medium text-content-secondary shadow-sm">
              <Cloud size={14} className="text-blue-400" />
              <span>AWS • GCP • Azure • Cloudflare</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface-elevated/80 px-4 py-2 text-xs font-medium text-content-secondary shadow-sm">
              <Download size={14} className="text-emerald-400" />
              <span>Terraform & Docker Compose</span>
            </div>
          </motion.div>
        </div>

        {/* Quick Chapter Navigation Ribbon */}
        <div className="sticky top-16 z-20 mb-12 -mx-4 px-4 py-3 glass border-y border-border/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1400px] items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <span className="text-xs font-bold uppercase tracking-wider text-content-muted shrink-0 mr-2 flex items-center gap-1.5">
              <Compass size={14} className="text-accent-500" />
              Chapters:
            </span>
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                onClick={() => scrollToChapter(ch.id)}
                className={`group flex shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  activeSection === ch.id
                    ? 'bg-accent-500 text-white shadow-md shadow-accent-500/25'
                    : 'border border-border/80 bg-surface-elevated text-content-secondary hover:border-accent-500/40 hover:text-content-primary'
                }`}
              >
                <span className="font-mono text-[10px] opacity-70">{ch.number}</span>
                <span>{ch.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CHAPTER 1: Three Core Workflows (Interactive Sandbox) */}
        {/* ========================================================================= */}
        <section id="modes" className="mb-20 scroll-mt-28">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs font-bold text-accent-500 uppercase tracking-wider mb-2">
                <span>Chapter 01</span>
              </div>
              <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
                Three Ways to Build Systems
              </h2>
              <p className="mt-1 text-sm text-content-secondary">
                Select your preferred approach depending on how fast or granular you want your design to be.
              </p>
            </div>
          </div>

          {/* Workflow Tabs Switcher */}
          <div className="rounded-3xl border border-border bg-surface-elevated/95 p-6 shadow-xl backdrop-blur-xl">
            <div className="flex flex-wrap gap-2 border-b border-border/60 pb-5">
              {WORKFLOW_DEMOS.map((tab) => {
                const isSelected = activeWorkflowTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveWorkflowTab(tab.id)}
                    className={`flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-bold transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r ' + tab.color + ' text-white shadow-lg shadow-accent-500/20'
                        : 'border border-border/80 bg-surface text-content-secondary hover:border-border-strong hover:text-content-primary'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{tab.name}</span>
                    <span className="rounded-md bg-black/20 px-2 py-0.5 text-[10px] font-mono font-medium">
                      {tab.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tab Details */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedWorkflow.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="mt-6 grid gap-8 lg:grid-cols-12 items-center"
              >
                {/* Left: Explanation & Steps */}
                <div className="lg:col-span-7 flex flex-col gap-5">
                  <div>
                    <h3 className="text-xl font-bold text-content-primary sm:text-2xl">
                      {selectedWorkflow.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-content-secondary">
                      {selectedWorkflow.summary}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3.5 pt-2">
                    {selectedWorkflow.steps.map((st, i) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-border/80 bg-surface p-4 transition-all hover:border-accent-500/40"
                      >
                        <div className="flex items-center gap-2 font-bold text-content-primary text-sm">
                          <CheckCircle2 size={16} className="text-accent-500 shrink-0" />
                          <span>{st.step}</span>
                        </div>
                        <p className="mt-1 text-xs text-content-secondary pl-6 leading-relaxed">
                          {st.description}
                        </p>
                        <div className="mt-2 pl-6 text-[11px] font-mono text-accent-400 font-semibold">
                          💡 {st.highlight}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <Button
                      size="lg"
                      onClick={() => navigate(selectedWorkflow.route)}
                      className="gap-2 font-bold shadow-lg shadow-accent-500/25"
                    >
                      <selectedWorkflow.icon size={18} />
                      <span>{selectedWorkflow.btnText}</span>
                      <ArrowRight size={16} />
                    </Button>
                  </div>
                </div>

                {/* Right: Live Interactive Card Preview */}
                <div className="lg:col-span-5">
                  <div className="rounded-3xl border border-accent-500/30 bg-surface p-5 shadow-2xl shadow-accent-500/10">
                    <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                        <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                        <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                        <span className="ml-2 text-xs font-mono text-content-muted">
                          {selectedWorkflow.id}.architecture.preview
                        </span>
                      </div>
                      <span className="rounded-full bg-accent-500/10 px-2 py-0.5 text-[10px] font-bold text-accent-500">
                        Interactive
                      </span>
                    </div>

                    {selectedWorkflow.promptSnippet && (
                      <div className="mb-4 rounded-2xl border border-border bg-surface-elevated p-3.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-accent-400 mb-1.5">
                          <span>PROMPT INPUT SAMPLE</span>
                          <button
                            onClick={() => handleCopy(selectedWorkflow.promptSnippet!)}
                            className="flex items-center gap-1 text-content-muted hover:text-accent-500"
                          >
                            {copiedSnippet ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                            <span>{copiedSnippet ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <p className="text-xs text-content-primary italic leading-relaxed">
                          "{selectedWorkflow.promptSnippet}"
                        </p>
                      </div>
                    )}

                    {/* Node Preview Simulation */}
                    <div className="flex flex-col gap-2.5 font-mono text-xs">
                      <div className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-cyan-300">
                        <div className="flex items-center gap-2">
                          <Bot size={15} />
                          <span className="font-bold">FastAPI + LangChain Worker</span>
                        </div>
                        <span className="text-[10px] rounded bg-cyan-500/20 px-1.5 py-0.5">REST / SSE</span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-300">
                        <div className="flex items-center gap-2">
                          <Database size={15} />
                          <span className="font-bold">Pinecone Vector DB (k-NN)</span>
                        </div>
                        <span className="text-[10px] rounded bg-emerald-500/20 px-1.5 py-0.5">gRPC</span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-300">
                        <div className="flex items-center gap-2">
                          <Layers size={15} />
                          <span className="font-bold">Redis Semantic Cache</span>
                        </div>
                        <span className="text-[10px] rounded bg-amber-500/20 px-1.5 py-0.5">TCP :6379</span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-purple-500/30 bg-purple-500/10 p-3 text-purple-300">
                        <div className="flex items-center gap-2">
                          <Cloud size={15} />
                          <span className="font-bold">PostgreSQL Workspace Store</span>
                        </div>
                        <span className="text-[10px] rounded bg-purple-500/20 px-1.5 py-0.5">AWS RDS</span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-content-muted pt-3 border-t border-border/50">
                      <span className="flex items-center gap-1 text-success">
                        <CheckCircle2 size={12} /> Score: 94/100
                      </span>
                      <span>5 ADRs Synthesized</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CHAPTER 2: Geno AI Prompt Studio Deep Dive */}
        {/* ========================================================================= */}
        <section id="geno-ai" className="mb-20 scroll-mt-28">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
              <span>Chapter 02</span>
            </div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
              Geno AI Prompt Studio
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              How natural language requirements translate into multi-tier distributed architectures.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-3xl border border-border bg-surface-elevated p-6 hover:border-accent-500/40 transition-all">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-500">
                <Sparkles size={22} />
              </div>
              <h3 className="text-lg font-bold text-content-primary">Prompt Formulation Formula</h3>
              <p className="mt-2 text-xs leading-relaxed text-content-secondary">
                For best results, specify: <strong>[Domain]</strong> + <strong>[Target Scale]</strong> + <strong>[Key Technologies]</strong> + <strong>[Special Protocols]</strong>.
              </p>
              <div className="mt-4 rounded-xl bg-surface-inset p-3 font-mono text-[11px] text-accent-400">
                "Build a [healthcare telehealth app] handling [100k users] on [AWS] with [WebRTC, PostgreSQL, and HIPAA OAuth2]"
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface-elevated p-6 hover:border-accent-500/40 transition-all">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
                <Zap size={22} />
              </div>
              <h3 className="text-lg font-bold text-content-primary">Keyboard Submission</h3>
              <p className="mt-2 text-xs leading-relaxed text-content-secondary">
                Just like ChatGPT, you can press <kbd className="rounded bg-surface-inset px-1.5 py-0.5 text-content-primary font-mono text-[10px]">Enter ↵</kbd> inside the prompt box to trigger instant generation, or <kbd className="rounded bg-surface-inset px-1.5 py-0.5 text-content-primary font-mono text-[10px]">Shift + Enter</kbd> to insert newlines.
              </p>
              <div className="mt-4 rounded-xl bg-surface-inset p-3 font-mono text-[11px] text-content-muted">
                ⌨️ Integrated action button right inside the composer.
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface-elevated p-6 hover:border-accent-500/40 transition-all">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 size={22} />
              </div>
              <h3 className="text-lg font-bold text-content-primary">One-Click Presets</h3>
              <p className="mt-2 text-xs leading-relaxed text-content-secondary">
                Explore curated enterprise prompt presets: Enterprise AI RAG, Crypto Matching Engine, Realtime Figma-like Canvas, Digital Banking, and Uber Logistics.
              </p>
              <div className="mt-4 rounded-xl bg-surface-inset p-3 font-mono text-[11px] text-emerald-400">
                🚀 Instant click-to-load templates.
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CHAPTER 3: Visual Canvas & Free Workspace */}
        {/* ========================================================================= */}
        <section id="canvas" className="mb-20 scroll-mt-28">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
              <span>Chapter 03</span>
            </div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
              The Visual Architecture Canvas
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              Drag, drop, connect, and customize every microservice, database, and message broker.
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-surface-elevated p-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/10 text-accent-500">
                  <MousePointer size={20} />
                </div>
                <h4 className="font-bold text-content-primary text-base">Drag & Drop Placement</h4>
                <p className="text-xs text-content-secondary leading-relaxed">
                  Grab any node from the sidebar library and place it onto the infinite grid canvas.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                  <Workflow size={20} />
                </div>
                <h4 className="font-bold text-content-primary text-base">Protocol-Tagged Wires</h4>
                <p className="text-xs text-content-secondary leading-relaxed">
                  Connect output to input handles. Wires display protocol badges (REST, gRPC, WebSocket, Kafka).
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                  <Activity size={20} />
                </div>
                <h4 className="font-bold text-content-primary text-base">Live AI Review Drawer</h4>
                <p className="text-xs text-content-secondary leading-relaxed">
                  Click the Geno AI audit button to trace all connections for single points of failure without leaving the canvas.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                  <Cloud size={20} />
                </div>
                <h4 className="font-bold text-content-primary text-base">Multi-AZ Cloud Zones</h4>
                <p className="text-xs text-content-secondary leading-relaxed">
                  Group services into VPC subnets, Availability Zones, and Edge CDN boundaries.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CHAPTER 4: Quantified Scoring & ADR Engine */}
        {/* ========================================================================= */}
        <section id="scoring" className="mb-20 scroll-mt-28">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">
              <span>Chapter 04</span>
            </div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
              Quantified Scoring & Automated ADRs
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              Never wonder whether an architecture is production-ready. The 5-pillar metric quantifies every design.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex items-center gap-2 font-bold text-cyan-400 text-sm mb-1">
                <Zap size={16} />
                <span>1. Scalability Score</span>
              </div>
              <p className="text-xs text-content-secondary leading-relaxed">
                Measures horizontal auto-scaling elasticity, statelessness of compute tiers, and distributed database sharding.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex items-center gap-2 font-bold text-rose-400 text-sm mb-1">
                <ShieldCheck size={16} />
                <span>2. Security Score</span>
              </div>
              <p className="text-xs text-content-secondary leading-relaxed">
                Checks for TLS encryption at rest/transit, API gateway auth boundaries, IAM least-privilege, and token verification.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex items-center gap-2 font-bold text-amber-400 text-sm mb-1">
                <Activity size={16} />
                <span>3. Performance Score</span>
              </div>
              <p className="text-xs text-content-secondary leading-relaxed">
                Evaluates p99 response times, async event streaming, Redis/Dragonfly caching hit ratios, and k-NN vector indexes.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm mb-1">
                <CheckCircle2 size={16} />
                <span>4. Reliability Score</span>
              </div>
              <p className="text-xs text-content-secondary leading-relaxed">
                Guarantees zero single points of failure with multi-AZ failover, circuit breakers, and dead-letter queues.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex items-center gap-2 font-bold text-blue-400 text-sm mb-1">
                <Cloud size={16} />
                <span>5. Cost Efficiency Score</span>
              </div>
              <p className="text-xs text-content-secondary leading-relaxed">
                Balancing scale-to-zero serverless functions against high-throughput dedicated compute instances to avoid over-provisioning.
              </p>
            </div>

            <div className="rounded-2xl border border-accent-500/30 bg-accent-500/10 p-5">
              <div className="flex items-center gap-2 font-bold text-accent-400 text-sm mb-1">
                <FileCheck size={16} />
                <span>Automated ADR Generation</span>
              </div>
              <p className="text-xs text-content-secondary leading-relaxed">
                Every node produces an Architectural Decision Record covering Context, Decision, Consequences, and Alternatives.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CHAPTER 5: Geno AI Live Copilot */}
        {/* ========================================================================= */}
        <section id="copilot" className="mb-20 scroll-mt-28">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
              <span>Chapter 05</span>
            </div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
              Geno AI Live Chat Copilot
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              Chat conversationally with your AI Principal Architect to refine your system live.
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-surface-elevated p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 flex flex-col gap-4">
                <h3 className="text-xl font-bold text-content-primary">
                  State-Grounded Conversational Modifications
                </h3>
                <p className="text-sm leading-relaxed text-content-secondary">
                  Open the Copilot drawer on the right side of the Architecture page. You can ask deep architectural questions or command Geno AI to execute live changes directly on your canvas graph.
                </p>

                <div className="flex flex-col gap-2 pt-2 text-xs">
                  <div className="flex items-center gap-2 rounded-xl bg-surface p-3 border border-border">
                    <span className="font-mono text-accent-500 font-bold">"Add a Redis cache in front of Postgres"</span>
                    <span className="text-[10px] text-content-muted ml-auto">Injects Cache Node & Rewires</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-surface p-3 border border-border">
                    <span className="font-mono text-accent-500 font-bold">"Migrate cloud from AWS to Cloudflare Workers"</span>
                    <span className="text-[10px] text-content-muted ml-auto">Updates Edge Bindings & KV</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-surface p-3 border border-border">
                    <span className="font-mono text-accent-500 font-bold">"Why did you choose Kafka over SQS?"</span>
                    <span className="text-[10px] text-content-muted ml-auto">Explains Tradeoffs & ADR</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-accent-500/30 bg-surface p-4 shadow-xl">
                  <div className="flex items-center gap-2 border-b border-border pb-3 mb-3 text-xs font-bold text-content-primary">
                    <Bot size={16} className="text-accent-500" />
                    <span>Geno AI Architecture Copilot</span>
                  </div>
                  <div className="rounded-xl bg-surface-elevated p-3 text-xs text-content-secondary leading-relaxed border border-border/60">
                    <p className="font-semibold text-content-primary mb-1">👋 Principal Systems Architect:</p>
                    "I analyzed your topology. Adding a Dragonfly in-memory cache between the API Gateway and PostgreSQL will reduce p99 read latency from 45ms to 1.8ms."
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CHAPTER 6: Exporting Production Artifacts */}
        {/* ========================================================================= */}
        <section id="exports" className="mb-20 scroll-mt-28">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
              <span>Chapter 06</span>
            </div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
              Exporting Production Artifacts
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              Deliver your design instantly to DevOps, engineers, executives, or clients.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 mb-3">
                <Code2 size={20} />
              </div>
              <h4 className="font-bold text-content-primary text-base">Terraform HCL</h4>
              <p className="mt-1 text-xs text-content-secondary leading-relaxed">
                Ready-to-deploy Infrastructure-as-Code files targeting your chosen cloud provider.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 mb-3">
                <Boxes size={20} />
              </div>
              <h4 className="font-bold text-content-primary text-base">Docker Compose</h4>
              <p className="mt-1 text-xs text-content-secondary leading-relaxed">
                A complete local development multi-container environment with ports and volumes.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 mb-3">
                <FileCode size={20} />
              </div>
              <h4 className="font-bold text-content-primary text-base">PlantUML & Mermaid</h4>
              <p className="mt-1 text-xs text-content-secondary leading-relaxed">
                Diagram markup ready to embed into GitHub READMEs, Notion, or internal engineering wikis.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 mb-3">
                <Download size={20} />
              </div>
              <h4 className="font-bold text-content-primary text-base">PNG & Vector PDF</h4>
              <p className="mt-1 text-xs text-content-secondary leading-relaxed">
                High-resolution presentation diagrams and executive summary reports.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CHAPTER 7: Shortcuts & Pro Tips */}
        {/* ========================================================================= */}
        <section id="shortcuts" className="mb-20 scroll-mt-28">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs font-bold text-accent-500 uppercase tracking-wider mb-2">
              <span>Chapter 07</span>
            </div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
              Keyboard Shortcuts & Pro Tips
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              Power user shortcuts to design systems at the speed of thought.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Shortcuts Table */}
            <div className="rounded-3xl border border-border bg-surface-elevated p-6">
              <h3 className="text-base font-bold text-content-primary mb-4 flex items-center gap-2">
                <Terminal size={18} className="text-accent-500" />
                <span>Canvas Hotkeys</span>
              </h3>

              <div className="flex flex-col gap-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-border">
                  <span className="text-content-secondary">Pan Canvas</span>
                  <kbd className="rounded bg-surface-inset px-2 py-1 font-mono text-accent-400 font-bold border border-border">Space + Drag</kbd>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-border">
                  <span className="text-content-secondary">Zoom In / Out</span>
                  <kbd className="rounded bg-surface-inset px-2 py-1 font-mono text-accent-400 font-bold border border-border">Scroll Wheel / Pinch</kbd>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-border">
                  <span className="text-content-secondary">Delete Selected Component / Wire</span>
                  <kbd className="rounded bg-surface-inset px-2 py-1 font-mono text-accent-400 font-bold border border-border">Backspace / Del</kbd>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-border">
                  <span className="text-content-secondary">Generate with Geno AI</span>
                  <kbd className="rounded bg-surface-inset px-2 py-1 font-mono text-accent-400 font-bold border border-border">Enter ↵</kbd>
                </div>
              </div>
            </div>

            {/* Pro Tips Cards */}
            <div className="flex flex-col gap-3">
              {PRO_TIPS.map((pt, i) => {
                const Icon = pt.icon;
                return (
                  <div
                    key={i}
                    className="rounded-2xl border border-border bg-surface-elevated p-4 transition-all hover:border-accent-500/40"
                  >
                    <div className="flex items-center gap-2 font-bold text-sm text-content-primary mb-1">
                      <Icon size={16} className="text-accent-500" />
                      <span>{pt.title}</span>
                    </div>
                    <p className="text-xs text-content-secondary leading-relaxed">
                      {pt.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CHAPTER 8: FAQ */}
        {/* ========================================================================= */}
        <section id="faq" className="mb-20 scroll-mt-28">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
              <span>Chapter 08</span>
            </div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              Everything you need to know about scaling, compliance, and exporting.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-border bg-surface-elevated transition-all"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="flex w-full items-center justify-between p-5 text-left font-bold text-sm text-content-primary hover:text-accent-500 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={18}
                      className={`text-content-muted transition-transform duration-200 ${isOpen ? 'rotate-180 text-accent-500' : ''}`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t border-border/60 bg-surface px-5 py-4 text-xs leading-relaxed text-content-secondary"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* Ready to Build CTA */}
        <div className="rounded-3xl border border-accent-500/40 bg-surface-elevated/95 p-8 sm:p-12 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-500">
            <Sparkles size={28} />
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
            You're Ready to Design Your System
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-content-secondary">
            Pick your preferred workflow and create production-grade distributed architectures right now.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              onClick={() => navigate('/geno-ai')}
              className="gap-2 font-bold shadow-lg shadow-accent-500/25"
            >
              <Sparkles size={16} />
              <span>Prompt Geno AI</span>
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate('/free-workspace')}
              className="gap-2 font-bold"
            >
              <Boxes size={16} className="text-cyan-400" />
              <span>Open Free Workspace</span>
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/create')}
            >
              <span>Step-by-Step Wizard</span>
              <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
