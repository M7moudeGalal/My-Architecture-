import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Check, ArrowRight } from 'lucide-react';
import { useArchitecture } from '@/hooks/useArchitecture';
import { useToastStore } from '@/store/toastStore';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import type { ScoreMetrics } from '@/types/architecture';

const metricLabels: Record<keyof ScoreMetrics, string> = {
  scalability: 'Scalability',
  performance: 'Performance',
  security: 'Security',
  maintainability: 'Maintainability',
  cost: 'Cost',
  complexity: 'Complexity',
};

export function AlternativesPanel() {
  const { alternatives, applyAlternative, score } = useArchitecture();
  const addToast = useToastStore((s) => s.addToast);

  if (alternatives.length === 0) return null;

  const handleApply = (index: number, name: string) => {
    applyAlternative(index);
    addToast('success', `Applied alternative architecture: ${name}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-xl border border-border bg-surface-elevated p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <Layers size={16} className="text-accent-500" />
        <h3 className="text-sm font-semibold text-content-secondary">Alternatives & Tradeoffs</h3>
      </div>

      <div className="flex flex-col gap-3">
        {/* Current */}
        {score && (
          <div className="rounded-lg border border-accent-500/30 bg-accent-500/5 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-accent-500">Recommended</span>
              <span className="font-mono text-sm font-bold text-content-primary">{score.overall}</span>
            </div>
            <div className="text-sm font-semibold text-content-primary">Current Architecture</div>
          </div>
        )}

        {alternatives.map((alt, index) => (
          <motion.div
            key={alt.name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="rounded-lg border border-border bg-surface p-3"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-content-muted">Alternative</span>
              <span className="font-mono text-sm font-bold text-content-primary">{alt.score}</span>
            </div>
            <div className="mb-3 text-sm font-semibold text-content-primary">{alt.name}</div>

            <div className="mb-3 flex flex-col gap-1">
              {(Object.keys(metricLabels) as (keyof ScoreMetrics)[]).slice(0, 5).map((key) => (
                <div key={key} className="flex items-center justify-between text-[10px]">
                  <span className="text-content-muted">{metricLabels[key]}</span>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1 w-12 overflow-hidden rounded-full bg-surface-inset">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          alt.metrics[key] >= 80 ? 'bg-success' :
                          alt.metrics[key] >= 60 ? 'bg-accent-500' :
                          'bg-warning',
                        )}
                        style={{ width: `${alt.metrics[key]}%` }}
                      />
                    </div>
                    <span className="w-6 text-right font-mono text-content-secondary">{alt.metrics[key]}</span>
                  </div>
                </div>
              ))}
            </div>

            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => handleApply(index, alt.name)}
            >
              <Check size={12} />
              Apply Architecture
              <ArrowRight size={12} />
            </Button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
