import { motion } from 'framer-motion';
import { Monitor, Network, Boxes, Database, Zap, Cloud } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PreviewNode {
  id: string;
  label: string;
  sublabel: string;
  icon: typeof Monitor;
  y: number;
}

const previewNodes: PreviewNode[] = [
  { id: 'client', label: 'Client', sublabel: 'Web & Mobile', icon: Monitor, y: 0 },
  { id: 'gateway', label: 'API Gateway', sublabel: 'Kong', icon: Network, y: 1 },
  { id: 'service', label: 'Services', sublabel: 'FastAPI', icon: Boxes, y: 2 },
  { id: 'data', label: 'Data Layer', sublabel: 'PostgreSQL + Redis', icon: Database, y: 3 },
];

export function ArchitecturePreview() {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (visibleCount >= previewNodes.length) {
      const reset = setTimeout(() => setVisibleCount(0), 4000);
      return () => clearTimeout(reset);
    }
    const timer = setTimeout(() => setVisibleCount((c) => c + 1), 700);
    return () => clearTimeout(timer);
  }, [visibleCount]);

  return (
    <div className="perspective-1000 relative w-full">
      <motion.div
        initial={{ opacity: 0, rotateX: 15 }}
        animate={{ opacity: 1, rotateX: 8 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="preserve-3d relative mx-auto max-w-md"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="rounded-2xl border border-border bg-surface-elevated/80 p-6 shadow-elevated backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-error/60" />
                <div className="h-2.5 w-2.5 rounded-full bg-warning/60" />
                <div className="h-2.5 w-2.5 rounded-full bg-success/60" />
              </div>
            </div>
            <span className="text-[10px] font-mono text-content-muted">architecture.preview</span>
          </div>

          <div className="flex flex-col gap-3">
            {previewNodes.map((node, index) => {
              const Icon = node.icon;
              const visible = index < visibleCount;
              const prevVisible = index < visibleCount - 1 || (visibleCount === previewNodes.length && index < previewNodes.length);

              return (
                <div key={node.id}>
                  {index > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={
                        index <= visibleCount
                          ? { height: 24, opacity: 1 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{ duration: 0.4 }}
                      className="flex justify-center overflow-hidden"
                    >
                      <motion.div
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: prevVisible ? 1 : 0 }}
                        transition={{ duration: 0.3 }}
                        className="w-px bg-gradient-to-b from-accent-500/40 to-accent-500/20"
                      />
                    </motion.div>
                  )}
                  <motion.div
                    initial={{ opacity: 0, x: -20, rotateY: -10 }}
                    animate={
                      visible
                        ? { opacity: 1, x: 0, rotateY: 0 }
                        : { opacity: 0, x: -20, rotateY: -10 }
                    }
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/10">
                      <Icon size={18} className="text-accent-500" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-content-primary">{node.label}</div>
                      <div className="text-xs text-content-muted">{node.sublabel}</div>
                    </div>
                    <motion.div
                      animate={visible ? { scale: [0, 1.2, 1] } : { scale: 0 }}
                      transition={{ duration: 0.4 }}
                      className="h-2 w-2 rounded-full bg-success"
                    />
                  </motion.div>
                </div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: visibleCount >= previewNodes.length ? 1 : 0 }}
            className="mt-4 flex items-center justify-between rounded-lg bg-surface-inset px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <Zap size={12} className="text-accent-500" />
              <span className="text-[10px] font-mono text-content-secondary">Score: 82/100</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Cloud size={12} className="text-content-muted" />
              <span className="text-[10px] font-mono text-content-muted">AWS EKS</span>
            </div>
          </motion.div>
        </div>

        <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-accent-500/10 via-transparent to-transparent blur-2xl" />
      </motion.div>
    </div>
  );
}
