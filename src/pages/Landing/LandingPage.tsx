import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Layers,
  Cloud,
  Gauge,
  Zap,
  Bot,
  Mail,
  Linkedin,
  Check,
  Copy,
  ExternalLink,
  Code2,
  Compass,
  Cpu,
  Boxes,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ArchitecturePreview } from '@/components/architecture/ArchitecturePreview';
import { AnimatedGrid } from '@/components/layout/AnimatedGrid';
import { useToastStore } from '@/store/toastStore';

interface FeatureCardData {
  icon: typeof Sparkles;
  title: string;
  description: string;
  badge: string;
  gradient: string;
  glowColor: string;
}

const features: FeatureCardData[] = [
  {
    icon: Sparkles,
    title: 'Architecture Generation',
    description: 'AI-powered engine analyzes requirements and generates complete, production-ready distributed architectures in seconds.',
    badge: 'Geno AI',
    gradient: 'bg-gradient-to-br from-cyan-400 to-blue-600',
    glowColor: 'rgba(6, 182, 212, 0.25)',
  },
  {
    icon: Layers,
    title: 'Tradeoff & ADR Engine',
    description: 'Every component comes with automated Architectural Decision Records (ADRs) explaining tradeoffs and rationales.',
    badge: 'ADR Engine',
    gradient: 'bg-gradient-to-br from-emerald-400 to-teal-600',
    glowColor: 'rgba(16, 185, 129, 0.25)',
  },
  {
    icon: Cloud,
    title: 'Cloud Mapping',
    description: 'Automatically map topologies to AWS, Azure, or GCP with native managed services and serverless bindings.',
    badge: 'Multi-Cloud',
    gradient: 'bg-gradient-to-br from-blue-400 to-indigo-600',
    glowColor: 'rgba(59, 130, 246, 0.25)',
  },
  {
    icon: ShieldCheck,
    title: 'Architecture Validation',
    description: 'Detect single points of failure, protocol mismatches, and compliance warnings before writing a single line of code.',
    badge: 'Validation Engine',
    gradient: 'bg-gradient-to-br from-rose-400 to-pink-600',
    glowColor: 'rgba(239, 68, 68, 0.25)',
  },
  {
    icon: Bot,
    title: 'Autonomous Graph Synthesis',
    description: 'Manipulate components live via conversational AI, apply instant optimizations, and revert changes with ctrl+z.',
    badge: 'State Grounding',
    gradient: 'bg-gradient-to-br from-violet-400 to-purple-600',
    glowColor: 'rgba(139, 92, 246, 0.25)',
  },
  {
    icon: Gauge,
    title: 'Quantified Architecture Score',
    description: 'Real-time quantified radar score across scalability, performance, security, cost efficiency, and complexity.',
    badge: 'Metric Matrix',
    gradient: 'bg-gradient-to-br from-amber-400 to-orange-600',
    glowColor: 'rgba(245, 158, 11, 0.25)',
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 220, damping: 20 } },
};

export function LandingPage() {
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const myEmail = 'modegalalmn1234@gmail.com';
  const myLinkedIn = 'https://www.linkedin.com/in/mahmoud-galal-bb6983321?utm_source=share_via&utm_content=profile&utm_medium=member_android';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(myEmail);
    setCopiedEmail(true);
    addToast('success', 'Email copied to clipboard!');
    setTimeout(() => setCopiedEmail(false), 3000);
  };

  return (
    <div className="relative min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pt-16 pb-24 sm:px-6 sm:pt-24">
        <AnimatedGrid />

        <div className="relative mx-auto grid max-w-[1600px] items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6"
          >
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-content-secondary shadow-sm">
              <Zap size={12} className="text-accent-500 animate-pulse" />
              <span>AI-Powered Architecture Design Engine</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-content-primary sm:text-5xl lg:text-6xl">
              My Architecture
            </h1>

            <h2 className="text-2xl font-bold tracking-tight text-content-secondary sm:text-3xl">
              Design the architecture before you write the code.
            </h2>

            <p className="max-w-lg text-base text-content-secondary leading-relaxed sm:text-lg">
              Turn complex software requirements into visual, interactive, and battle-tested distributed architectures in seconds.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" onClick={() => navigate('/geno-ai')} className="gap-2 font-bold shadow-lg shadow-accent-500/25">
                <Sparkles size={16} />
                Try Geno AI Prompt
                <ArrowRight size={16} />
              </Button>
              <Button size="lg" variant="secondary" onClick={() => navigate('/free-workspace')} className="gap-2">
                <Boxes size={16} className="text-cyan-400" />
                Free Workspace
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/create')}>
                Wizard Configurator
              </Button>
              <Button size="lg" variant="ghost" onClick={() => navigate('/tutorial')} className="gap-2 border border-border/80 hover:border-accent-500/40 hover:bg-accent-500/10">
                <BookOpen size={16} className="text-accent-400" />
                Tutorial
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <ArchitecturePreview />
          </motion.div>
        </div>
      </section>

      {/* Powerful Features Section */}
      <section className="relative px-4 py-16 sm:px-6 sm:py-24 border-t border-border/60">
        <div className="mx-auto max-w-[1600px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-14 text-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs font-bold text-accent-500 uppercase tracking-wider mb-3">
              <Boxes size={13} />
              <span>Full-Spectrum System Design</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
              Everything you need to design better systems
            </h2>
            <p className="mt-3 text-base text-content-secondary max-w-2xl mx-auto">
              From natural language prompts to a validated, scored, and exportable architecture roadmap.
            </p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={item}
                whileHover={{ y: -6, scale: 1.015 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-surface-elevated p-7 transition-all duration-300 hover:border-border-strong hover:shadow-2xl"
                style={{
                  boxShadow: `0 10px 30px -10px ${feature.glowColor}`,
                }}
              >
                {/* Background glow accent */}
                <div
                  className="absolute -right-16 -top-16 h-36 w-36 rounded-full blur-3xl opacity-20 transition-opacity duration-300 group-hover:opacity-40 pointer-events-none"
                  style={{ background: feature.glowColor }}
                />

                <div>
                  {/* Top bar with Icon & Badge */}
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${feature.gradient} text-white shadow-lg shadow-black/10 transition-transform duration-300 group-hover:scale-110`}
                    >
                      <feature.icon size={26} />
                    </div>

                    <span className="rounded-full border border-border bg-surface-inset px-3 py-1 text-[11px] font-mono font-bold text-content-muted">
                      {feature.badge}
                    </span>
                  </div>

                  <h3 className="mb-2 text-lg font-bold text-content-primary tracking-tight group-hover:text-accent-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-content-secondary">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-accent-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <span>Explore capability</span>
                  <ArrowRight size={13} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* About Section: Built by Mahmoud Galal */}
      <section className="relative px-4 py-20 sm:px-6 sm:py-28 border-t border-border/60 bg-gradient-to-b from-surface to-surface-elevated/80">
        <div className="mx-auto max-w-[1200px]">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-3xl border border-accent-500/30 bg-surface-elevated p-8 sm:p-12 shadow-2xl shadow-accent-500/5 backdrop-blur-xl"
          >
            {/* Ambient Background Aura */}
            <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent-500/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid gap-8 lg:grid-cols-12 items-center">
              {/* Creator Profile Column */}
              <div className="lg:col-span-5 flex flex-col items-center text-center lg:items-start lg:text-left">
                <div className="relative mb-5 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-accent-500 via-cyan-500 to-blue-600 text-white font-extrabold text-3xl shadow-xl shadow-accent-500/25">
                  MG
                  <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-surface-elevated border-2 border-surface shadow">
                    <Code2 size={14} className="text-accent-500" />
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs font-bold text-accent-500 mb-2">
                  <Compass size={12} />
                  <span>CREATOR & SOFTWARE ARCHITECT</span>
                </div>

                <h3 className="text-2xl font-black tracking-tight text-content-primary sm:text-3xl">
                  Mahmoud Galal
                </h3>
                <p className="mt-1 text-sm text-content-muted font-medium">
                  Author & Developer of My Architecture & Geno AI
                </p>

                {/* Direct Action Contacts */}
                <div className="mt-6 flex flex-col sm:flex-row lg:flex-col gap-3 w-full">
                  {/* Email Button */}
                  <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-2 shadow-sm">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-500/10 text-accent-500">
                      <Mail size={16} />
                    </div>
                    <div className="min-w-0 flex-1 text-left">
                      <div className="text-[10px] font-mono uppercase text-content-muted">Email Contact</div>
                      <a
                        href={`mailto:${myEmail}`}
                        className="truncate block text-xs font-bold text-content-primary hover:text-accent-500 transition-colors"
                      >
                        {myEmail}
                      </a>
                    </div>
                    <button
                      onClick={handleCopyEmail}
                      title="Copy email"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-content-muted hover:bg-surface-inset hover:text-content-primary transition-colors"
                    >
                      {copiedEmail ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                    </button>
                  </div>

                  {/* LinkedIn Button */}
                  <a
                    href={myLinkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-2xl border border-[#0077b5]/30 bg-[#0077b5]/10 p-3 text-xs font-bold text-[#0077b5] transition-all hover:bg-[#0077b5]/20 hover:border-[#0077b5]"
                  >
                    <div className="flex items-center gap-2.5">
                      <Linkedin size={18} />
                      <span>Connect on LinkedIn</span>
                    </div>
                    <ExternalLink size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                </div>
              </div>

              {/* Story & Mission Column */}
              <div className="lg:col-span-7 flex flex-col gap-4 lg:border-l lg:border-border/60 lg:pl-10">
                <div className="inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-500">
                  <Sparkles size={14} />
                  <span>Why I Built This Tool</span>
                </div>

                <h4 className="text-xl font-bold tracking-tight text-content-primary sm:text-2xl">
                  Making system architecture and project roadmaps accessible and effortless for every developer.
                </h4>

                <div className="flex flex-col gap-3 text-sm leading-relaxed text-content-secondary">
                  <p>
                    Throughout modern software engineering, one of the greatest challenges is bridging the gap between high-level business requirements and a resilient, scalable architecture. Far too many projects experience painful rewrites and scalability bottlenecks because architectural decisions were made after code was already written.
                  </p>
                  <p>
                    I created <strong>My Architecture</strong> and <strong>Geno AI</strong> to give developers, tech leads, and engineering teams a comprehensive roadmap platform. By turning requirements into validated topologies, quantifying metrics across scalability, cost, and complexity, and offering automated tradeoff analysis and ADR generation, developers can design with absolute confidence before writing a single line of code.
                  </p>
                </div>

                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-2xl border border-border bg-surface p-3.5 text-center">
                    <div className="text-base font-extrabold text-accent-500">Instant</div>
                    <div className="text-[11px] text-content-muted mt-0.5">Roadmap Generation</div>
                  </div>
                  <div className="rounded-2xl border border-border bg-surface p-3.5 text-center">
                    <div className="text-base font-extrabold text-success">Zero</div>
                    <div className="text-[11px] text-content-muted mt-0.5">Architecture Guesswork</div>
                  </div>
                  <div className="rounded-2xl border border-border bg-surface p-3.5 text-center col-span-2 sm:col-span-1">
                    <div className="text-base font-extrabold text-info">Geno AI</div>
                    <div className="text-[11px] text-content-muted mt-0.5">Natural Language Engine</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative px-4 py-16 sm:px-6 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl rounded-3xl border border-border bg-surface-elevated p-12 text-center shadow-xl"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-500">
            <Bot size={28} />
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-content-primary sm:text-3xl">
            Ready to design your system architecture?
          </h2>
          <p className="mt-3 text-base text-content-secondary max-w-xl mx-auto">
            Choose your requirements with the visual configurator or prompt Geno AI to build the entire system autonomously.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => navigate('/geno-ai')} className="gap-2 font-bold shadow-lg shadow-accent-500/25">
              <Sparkles size={16} />
              Launch Geno AI Studio
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/create')}>
              Step-by-Step Wizard
              <ArrowRight size={16} />
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/tutorial')} className="gap-2">
              <BookOpen size={16} className="text-accent-400" />
              Tutorial Guide
            </Button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
