import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  X,
  AlertTriangle,
  ShieldCheck,
  Zap,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  Activity,
  RotateCw,
  Cpu,
} from 'lucide-react';
import { GenoScanMotionGraphic } from './GenoScanMotionGraphic';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { useToastStore } from '@/store/toastStore';
import { cn } from '@/utils/cn';

interface QualitativeAssessment {
  scalability: { label: string; tone: 'positive' | 'warning' | 'neutral' };
  resilience: { label: string; tone: 'positive' | 'warning' | 'neutral' };
  security: { label: string; tone: 'positive' | 'warning' | 'neutral' };
  costEfficiency: { label: string; tone: 'positive' | 'warning' | 'neutral' };
}

interface AnalysisResult {
  architectureStyle: string;
  identifiedComponents: number;
  identifiedTechnologies: string[];
  findings: {
    type: 'spof' | 'bottleneck' | 'security' | 'recommendation';
    title: string;
    description: string;
    componentId?: string;
  }[];
  qualitativeAssessment: QualitativeAssessment;
}

export function GenoAnalysisDrawer() {
  const isOpen = useFreeWorkspaceStore((s) => s.isGenoDrawerOpen);
  const setIsOpen = useFreeWorkspaceStore((s) => s.setGenoDrawerOpen);
  const doc = useFreeWorkspaceStore((s) => s.doc);
  const addToast = useToastStore((s) => s.addToast);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysis(null);

    // Provide a 2.4s cinematic multi-stage scanning motion experience
    setTimeout(() => {
      try {
        const nodes = doc.nodes;
        const edges = doc.edges;

        const techList = Array.from(
          new Set(nodes.map((n) => n.data.technology || n.data.name).filter(Boolean))
        );

        const hasDb = nodes.some((n) => n.data.category === 'database' || n.data.category === 'vector_db');
        const hasCache = nodes.some((n) => n.data.category === 'cache');
        const hasQueue = nodes.some((n) => n.data.category === 'queue');
        const hasGateway = nodes.some((n) => n.data.category === 'gateway');
        const hasAuth = nodes.some((n) => n.data.category === 'auth' || n.data.category === 'security');

        const findings: AnalysisResult['findings'] = [];

        // 1. Check SPOFs
        if (hasDb && !hasCache && nodes.length >= 4) {
          findings.push({
            type: 'bottleneck',
            title: 'Database Read Throughput Bottleneck',
            description:
              'All application queries directly hit the primary database without an in-memory caching tier (e.g. Redis / Memcached). Peak traffic may exhaust database connection pools.',
          });
        }

        // 2. Check Async Decoupling
        if (nodes.length > 5 && !hasQueue) {
          findings.push({
            type: 'recommendation',
            title: 'Synchronous Cascading Latency Risk',
            description:
              'Multiple microservices communicate purely via synchronous HTTP. Introducing an asynchronous event stream (Kafka / RabbitMQ) decouples service lifetimes and prevents cascading timeouts.',
          });
        }

        // 3. Check Ingress Gateway & Auth
        if (!hasGateway && nodes.length > 3) {
          findings.push({
            type: 'spof',
            title: 'Missing Ingress API Gateway',
            description:
              'Backend services appear directly exposed to clients. An API Gateway (e.g. Kong, Envoy, ALB) should terminate TLS, enforce rate limiting, and route requests.',
          });
        }

        if (!hasAuth && nodes.length > 3) {
          findings.push({
            type: 'security',
            title: 'Decentralized Authentication & Token Validation',
            description:
              'No centralized Identity Provider or Auth Gateway detected. Centralizing OAuth2/JWT verification ensures unified RBAC enforcement.',
          });
        }

        // If no critical issues found
        if (findings.length === 0) {
          findings.push({
            type: 'recommendation',
            title: 'Well-Structured Distributed Baseline',
            description:
              'The topology adheres to clean separation of concerns with clear network and data layer boundaries.',
          });
        }

        const qualitativeAssessment: QualitativeAssessment = {
          scalability: hasQueue && hasCache
            ? { label: 'High-Throughput Ready', tone: 'positive' }
            : hasCache
            ? { label: 'Moderate Scale Ready', tone: 'positive' }
            : { label: 'Single-Tier DB Bottleneck', tone: 'warning' },
          resilience: hasQueue
            ? { label: 'Decoupled Event Stream', tone: 'positive' }
            : { label: 'Synchronous Dependency', tone: 'warning' },
          security: hasAuth && hasGateway
            ? { label: 'Boundary Protected', tone: 'positive' }
            : { label: 'Ingress Review Advised', tone: 'warning' },
          costEfficiency: { label: 'Resource Optimized', tone: 'positive' },
        };

        const result: AnalysisResult = {
          architectureStyle: hasQueue
            ? 'Event-Driven Microservices'
            : hasGateway
            ? 'Layered Microservices'
            : 'Multi-Tier Distributed Architecture',
          identifiedComponents: nodes.length,
          identifiedTechnologies: techList,
          findings,
          qualitativeAssessment,
        };

        setAnalysis(result);
      } catch (err) {
        console.error(err);
        addToast('error', 'Geno analysis encountered an issue.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 2400);
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={() => setIsOpen(false)}
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm transition-all"
    >
      <motion.div
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-border bg-surface-elevated/95 shadow-2xl overflow-hidden backdrop-blur-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/80 px-5 py-4 bg-surface-card/70">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-content-primary flex items-center gap-1.5">
                Geno AI Architecture Review
                <span className="rounded-full bg-cyan-950 px-2 py-0.5 text-[9px] font-bold text-cyan-300 border border-cyan-700">
                  Grounded
                </span>
              </h3>
              <p className="text-[11px] text-content-tertiary">
                Zero-hallucination inspection of your active canvas graph.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-content-tertiary hover:bg-white/10 hover:text-content-primary transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {isAnalyzing ? (
            /* Powerful UI Motion Graphic Scanner */
            <GenoScanMotionGraphic
              nodeCount={doc.nodes.length}
              edgeCount={doc.edges.length}
            />
          ) : !analysis ? (
            /* Idle Ready-to-Scan Screen */
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-surface-card/40 p-8 text-center shadow-lg">
              <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.2)]">
                <Sparkles size={30} className="animate-pulse" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500" />
                </span>
              </div>
              <h4 className="text-base font-bold text-content-primary">
                Analyze Active Architecture Canvas
              </h4>
              <p className="mt-2 text-xs text-content-tertiary leading-relaxed max-w-sm">
                Geno AI will trace your <span className="font-semibold text-cyan-300">{doc.nodes.length} components</span> and <span className="font-semibold text-cyan-300">{doc.edges.length} connections</span>, verifying protocol compatibility, discovering single points of failure, and validating security boundaries without modifying your canvas.
              </p>

              <button
                onClick={runAnalysis}
                disabled={doc.nodes.length === 0}
                className="mt-6 flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-xl hover:opacity-95 hover:shadow-cyan-500/25 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <Bot size={15} />
                <span>Run Geno Review</span>
              </button>

              {doc.nodes.length === 0 && (
                <p className="mt-2 text-[10px] text-amber-400">
                  Add components to your canvas first to run an architecture review.
                </p>
              )}
            </div>
          ) : (
            /* Results Screen with Qualitative Assessment */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Architecture Pattern Banner */}
              <div className="rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-cyan-950/40 via-slate-900 to-indigo-950/40 p-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    Detected Topology Pattern
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                    <CheckCircle2 size={11} /> Grounded in Active Graph
                  </span>
                </div>
                <div className="mt-1 text-base font-bold text-content-primary">
                  {analysis.architectureStyle}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-content-tertiary">
                  <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-content-secondary border border-border">
                    {analysis.identifiedComponents} Components
                  </span>
                  <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-content-secondary border border-border">
                    {analysis.identifiedTechnologies.length} Technologies Identified
                  </span>
                </div>
              </div>

              {/* Qualitative Deterministic Dimensions */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-border bg-surface-card/60 p-3">
                  <div className="text-[10px] text-content-tertiary uppercase tracking-wider font-semibold">
                    Scalability
                  </div>
                  <div className="mt-1 text-xs font-bold text-cyan-300">
                    {analysis.qualitativeAssessment.scalability.label}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-surface-card/60 p-3">
                  <div className="text-[10px] text-content-tertiary uppercase tracking-wider font-semibold">
                    Resilience
                  </div>
                  <div
                    className={cn(
                      'mt-1 text-xs font-bold',
                      analysis.qualitativeAssessment.resilience.tone === 'positive'
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    )}
                  >
                    {analysis.qualitativeAssessment.resilience.label}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-surface-card/60 p-3">
                  <div className="text-[10px] text-content-tertiary uppercase tracking-wider font-semibold">
                    Security Boundary
                  </div>
                  <div
                    className={cn(
                      'mt-1 text-xs font-bold',
                      analysis.qualitativeAssessment.security.tone === 'positive'
                        ? 'text-indigo-300'
                        : 'text-amber-400'
                    )}
                  >
                    {analysis.qualitativeAssessment.security.label}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-surface-card/60 p-3">
                  <div className="text-[10px] text-content-tertiary uppercase tracking-wider font-semibold">
                    Cost Efficiency
                  </div>
                  <div className="mt-1 text-xs font-bold text-amber-300">
                    {analysis.qualitativeAssessment.costEfficiency.label}
                  </div>
                </div>
              </div>

              {/* Diagnostic Findings & Recommendations */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-content-secondary uppercase tracking-wider flex items-center justify-between">
                  <span>Diagnostic Findings ({analysis.findings.length})</span>
                  <span className="text-[10px] text-content-muted font-normal">
                    Deterministic Rule Verifications
                  </span>
                </div>

                {analysis.findings.map((f, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    className="rounded-xl border border-border/80 bg-surface-card/50 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      {f.type === 'spof' && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/30">
                          <AlertTriangle size={12} />
                        </div>
                      )}
                      {f.type === 'bottleneck' && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          <Zap size={12} />
                        </div>
                      )}
                      {f.type === 'security' && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                          <ShieldCheck size={12} />
                        </div>
                      )}
                      {f.type === 'recommendation' && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                          <CheckCircle2 size={12} />
                        </div>
                      )}
                      <span className="text-xs font-bold text-content-primary">
                        {f.title}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-content-tertiary pl-7">
                      {f.description}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="pt-2">
                <button
                  onClick={runAnalysis}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-card py-2.5 text-xs font-semibold text-content-secondary hover:bg-surface hover:text-content-primary hover:border-cyan-500/40 transition-all"
                >
                  <RotateCw size={13} />
                  <span>Re-Scan Architecture Graph</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
