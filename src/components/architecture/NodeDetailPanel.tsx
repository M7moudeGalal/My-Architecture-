import { motion, AnimatePresence } from 'framer-motion';
import { X, Cpu, Cloud, MessageSquare, Lightbulb, Link2 } from 'lucide-react';
import { useArchitecture } from '@/hooks/useArchitecture';
import { findNode, getNodeDependencies } from '@/utils/graph';
import { cn } from '@/utils/cn';

export function NodeDetailPanel({ onClose }: { onClose: () => void }) {
  const { graph, selectedNodeId } = useArchitecture();

  if (!graph || !selectedNodeId) return null;

  const node = findNode(graph, selectedNodeId);
  if (!node) return null;

  const dependencies = getNodeDependencies(graph, selectedNodeId);

  const sections = [
    node.technology && { icon: Cpu, label: 'Technology', value: node.technology },
    node.deployment && { icon: Cloud, label: 'Deployment', value: node.deployment },
    node.platform && { icon: Cloud, label: 'Platform', value: node.platform },
    node.communication && { icon: MessageSquare, label: 'Communication', value: node.communication },
  ].filter(Boolean) as { icon: typeof Cpu; label: string; value: string }[];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="absolute right-0 top-0 z-20 h-full w-full max-w-sm overflow-y-auto border-l border-border bg-surface-overlay p-5 shadow-elevated"
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-content-primary">{node.name}</h3>
            <span className={cn(
              'mt-1 inline-block rounded-md px-2 py-0.5 text-[10px] font-mono uppercase',
              node.status === 'valid' && 'bg-success/10 text-success',
              node.status === 'warning' && 'bg-warning/10 text-warning',
              node.status === 'conflict' && 'bg-error/10 text-error',
            )}>
              {node.status}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-content-muted hover:bg-surface-inset hover:text-content-primary transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {sections.map((section) => (
            <div key={section.label}>
              <div className="mb-1 flex items-center gap-1.5 text-xs text-content-muted">
                <section.icon size={12} />
                {section.label}
              </div>
              <div className="text-sm font-medium text-content-primary">{section.value}</div>
            </div>
          ))}

          {node.responsibilities && node.responsibilities.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-semibold uppercase text-content-muted">Responsibilities</div>
              <ul className="flex flex-col gap-1.5">
                {node.responsibilities.map((r, i) => (
                  <motion.li
                    key={r}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-2 text-sm text-content-secondary"
                  >
                    <div className="h-1 w-1 rounded-full bg-accent-500" />
                    {r}
                  </motion.li>
                ))}
              </ul>
            </div>
          )}

          {dependencies.length > 0 && (
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase text-content-muted">
                <Link2 size={12} />
                Dependencies
              </div>
              <div className="flex flex-wrap gap-1.5">
                {dependencies.map((dep) => (
                  <span
                    key={dep.id}
                    className="rounded-md border border-border bg-surface px-2 py-1 text-xs text-content-secondary"
                  >
                    {dep.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {node.reasoning && (
            <div className="rounded-lg border border-accent-500/20 bg-accent-500/5 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-accent-500">
                <Lightbulb size={12} />
                Why this component?
              </div>
              <p className="text-sm leading-relaxed text-content-secondary">{node.reasoning}</p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
