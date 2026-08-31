import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Zap,
  Wrench,
  DollarSign,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Layers,
  ChevronDown,
  ChevronUp,
  Bot,
  Sparkles,
  Info,
} from 'lucide-react';
import { useArchitectureStore } from '@/store/architectureStore';
import { GenoChatAssistant } from './GenoChatAssistant';
import type { CategoryAssessment, AssessmentLevel } from '@/types/architecture';
import { cn } from '@/utils/cn';

const categoryIcons: Record<string, typeof TrendingUp> = {
  scalability: TrendingUp,
  performance: Zap,
  security: ShieldCheck,
  maintainability: Wrench,
  cost: DollarSign,
  complexity: Cpu,
};

const levelBadgeStyles: Record<AssessmentLevel, { bg: string; text: string; border: string }> = {
  Optimal: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  Strong: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  Moderate: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  Low: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
  Concerning: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30' },
  'Insufficient Information': { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/30' },
};

function CategoryCard({ item, index }: { item: CategoryAssessment; index: number }) {
  const [expanded, setExpanded] = useState(true);
  const Icon = categoryIcons[item.category] ?? Layers;
  const badgeStyle = levelBadgeStyles[item.level] ?? levelBadgeStyles.Moderate;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="rounded-2xl border border-border bg-surface-elevated overflow-hidden shadow-sm hover:border-border-strong transition-all"
    >
      {/* Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between p-4 cursor-pointer select-none bg-surface/40 hover:bg-surface/70 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-500/10 text-accent-500">
            <Icon size={16} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-content-primary">{item.label}</h4>
            <p className="text-[11px] text-content-muted">{item.reason}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
              badgeStyle.bg,
              badgeStyle.text,
              badgeStyle.border,
            )}
          >
            {item.level}
          </span>
          <div className="text-content-muted">
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </div>
        </div>
      </div>

      {/* Expanded Evidence Details */}
      {expanded && (
        <div className="p-4 pt-2 border-t border-border/50 flex flex-col gap-3 text-xs bg-surface/20">
          {/* Positive Evidence */}
          {item.positive_evidence && item.positive_evidence.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 size={12} /> Positive Evidence
              </span>
              <ul className="space-y-1 pl-1">
                {item.positive_evidence.map((pos, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-content-secondary leading-relaxed">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{pos}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Concerns / Negative Evidence */}
          {item.concerns && item.concerns.length > 0 && (
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 font-semibold flex items-center gap-1">
                <AlertTriangle size={12} /> Concerns & Gaps
              </span>
              <ul className="space-y-1 pl-1">
                {item.concerns.map((con, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-rose-300 leading-relaxed">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Insufficient info explanation */}
          {item.level === 'Insufficient Information' && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-inset border border-border text-content-muted">
              <HelpCircle size={14} className="text-accent-500 shrink-0" />
              <span>Specification required to formulate evidence-based assessment.</span>
            </div>
          )}

          {/* Related Components Pills */}
          {item.related_components && item.related_components.length > 0 && (
            <div className="pt-2 border-t border-border/40 flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-content-muted font-mono">Related:</span>
              {item.related_components.map((comp, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-surface-inset border border-border px-2 py-0.5 text-[10px] font-mono text-content-secondary font-medium"
                >
                  {comp}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export function ScorePanel() {
  const { result } = useArchitectureStore();
  const assessment = result?.assessment;

  return (
    <div className="flex flex-col gap-5">
      {/* Overall Assessment Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-surface-elevated p-5 shadow-sm"
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-accent-500" />
            <h3 className="text-sm font-bold text-content-primary">Evidence-Based Architecture Assessment</h3>
          </div>
          <span className="rounded-full bg-accent-500/10 border border-accent-500/30 px-3 py-0.5 text-xs font-semibold text-accent-500">
            {assessment?.overall_status ?? 'Production Ready'}
          </span>
        </div>

        <p className="text-xs text-content-secondary leading-relaxed bg-surface/60 p-3 rounded-xl border border-border/60">
          {assessment?.overall_summary ??
            'All architectural categories are evaluated directly from component topology, protocols, cloud primitives, and detected failure domains.'}
        </p>

        {/* Key Strengths & Recommendations */}
        {assessment?.recommendations && assessment.recommendations.length > 0 && (
          <div className="mt-3.5 pt-3 border-t border-border/60 flex flex-col gap-1.5">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-accent-400 flex items-center gap-1">
              <Sparkles size={11} /> Priority Architectural Next Steps
            </span>
            <ul className="space-y-1 text-xs text-content-secondary">
              {assessment.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-accent-500 font-bold">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>

      {/* 6 Deterministic Category Breakdown Cards */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-content-muted">
            Evaluation by Category
          </h4>
          <span className="text-[10px] font-mono text-content-muted">6 Categories Evaluated</span>
        </div>

        {assessment?.categories &&
          Object.values(assessment.categories).map((item, idx) => (
            <CategoryCard key={item.category} item={item} index={idx} />
          ))}
      </div>

      {/* Interactive Geno AI Copilot */}
      <div>
        <div className="mb-2 flex items-center gap-2 px-1">
          <Bot size={15} className="text-accent-500" />
          <span className="text-xs font-bold text-content-primary">Discuss Assessment with Geno AI</span>
        </div>
        <GenoChatAssistant />
      </div>
    </div>
  );
}
