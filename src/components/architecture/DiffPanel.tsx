import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, RefreshCw, X } from 'lucide-react';
import { useArchitecture } from '@/hooks/useArchitecture';

export function DiffPanel({ onClose }: { onClose?: () => void }) {
  const { diff } = useArchitecture();

  return (
    <AnimatePresence>
      {diff && (diff.added.length > 0 || diff.removed.length > 0 || diff.changed.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: -10, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -10, height: 0 }}
          className="overflow-hidden"
        >
          <div className="rounded-xl border border-border bg-surface-elevated p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-content-secondary">Architecture Changes</h3>
              {onClose && (
                <button
                  onClick={onClose}
                  className="rounded-md p-1 text-content-muted hover:text-content-primary transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              {diff.added.map((item) => (
                <motion.div
                  key={`add-${item}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-xs"
                >
                  <div className="flex h-4 w-4 items-center justify-center rounded bg-success/10">
                    <Plus size={10} className="text-success" />
                  </div>
                  <span className="text-content-secondary">{item}</span>
                </motion.div>
              ))}

              {diff.removed.map((item) => (
                <motion.div
                  key={`rem-${item}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-xs"
                >
                  <div className="flex h-4 w-4 items-center justify-center rounded bg-error/10">
                    <Minus size={10} className="text-error" />
                  </div>
                  <span className="text-content-secondary line-through">{item}</span>
                </motion.div>
              ))}

              {diff.changed.map((item) => (
                <motion.div
                  key={`chg-${item}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-xs"
                >
                  <div className="flex h-4 w-4 items-center justify-center rounded bg-warning/10">
                    <RefreshCw size={10} className="text-warning" />
                  </div>
                  <span className="text-content-secondary">{item}</span>
                </motion.div>
              ))}
            </div>

            {diff.reason && (
              <div className="mt-3 rounded-lg bg-surface-inset p-2.5">
                <span className="text-[10px] font-semibold uppercase text-content-muted">Reason</span>
                <p className="mt-0.5 text-xs text-content-secondary">{diff.reason}</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
