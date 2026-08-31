import { motion } from 'framer-motion';
import { CheckCircle2, Lightbulb, FileText, ArrowRight, ShieldCheck, Scale } from 'lucide-react';
import { useArchitecture } from '@/hooks/useArchitecture';

export function DecisionsPanel() {
  const { decisions, result } = useArchitecture();
  const adrs = result?.adrs ?? [];

  if (decisions.length === 0 && adrs.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      {/* Full ADRs if returned by Backend Engine */}
      {adrs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-accent-500/30 bg-surface-elevated p-4 shadow-sm"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-accent-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-accent-500">
                Architectural Decision Records (ADRs)
              </h3>
            </div>
            <span className="rounded bg-accent-500/10 px-2 py-0.5 text-[10px] font-mono text-accent-400">
              Geno Decision Engine
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {adrs.map((adr) => (
              <div
                key={adr.id}
                className="rounded-xl border border-border bg-surface p-3 text-xs leading-relaxed"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono font-bold text-accent-400 text-[11px]">{adr.id}: {adr.title}</span>
                  {adr.confidence && (
                    <span className="text-[10px] text-content-muted">{(adr.confidence * 100).toFixed(0)}% confidence</span>
                  )}
                </div>

                <div className="mb-2 text-content-secondary">
                  <strong className="text-content-primary">Context:</strong> {adr.context}
                </div>

                <div className="mb-2 rounded-lg bg-surface-inset p-2 border border-border/80">
                  <div className="font-semibold text-content-primary flex items-center gap-1 text-[11px] text-success">
                    <CheckCircle2 size={12} />
                    <span>Decision: {adr.decision}</span>
                  </div>
                  <div className="text-[11px] text-content-secondary mt-1">{adr.rationale}</div>
                </div>

                {adr.tradeoffs && adr.tradeoffs.length > 0 && (
                  <div className="text-[11px] text-content-muted">
                    <strong className="text-content-secondary flex items-center gap-1 mb-1">
                      <Scale size={11} /> Tradeoffs & Consequences:
                    </strong>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {adr.tradeoffs.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Component Level Decisions */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-border bg-surface-elevated p-4 shadow-sm"
      >
        <div className="mb-3 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-success" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-content-secondary">
            Component Selections & Reasoning
          </h3>
        </div>

        <div className="flex flex-col gap-2.5">
          {decisions.map((decision, index) => (
            <motion.div
              key={decision.decision}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-xl border border-border bg-surface p-3"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/10">
                  <CheckCircle2 size={12} className="text-success" />
                </div>
                <span className="text-xs font-bold text-content-primary">{decision.decision}</span>
              </div>
              <div className="mt-1.5 flex items-start gap-2 pl-7">
                <Lightbulb size={12} className="mt-0.5 shrink-0 text-content-muted" />
                <p className="text-xs leading-relaxed text-content-secondary">{decision.reason}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
