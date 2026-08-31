import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Layers,
  Boxes,
  Network,
  Zap,
  Radio,
  Binary,
  GitFork,
  ShieldCheck,
  Globe2,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { useConfigStore } from '@/store/configStore';
import { ARCHITECTURE_STYLES } from '@/utils/options';
import { cn } from '@/utils/cn';
import type { ArchitectureStyle } from '@/types/architecture';

const styleIcons: Record<string, { icon: LucideIcon; gradient: string; badge: string }> = {
  auto: {
    icon: Sparkles,
    gradient: 'bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-cyan-500/25',
    badge: 'AI Recommended',
  },
  rag_ai_pipeline: {
    icon: Binary,
    gradient: 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-violet-500/25',
    badge: 'Vector & GenAI',
  },
  cqrs: {
    icon: GitFork,
    gradient: 'bg-gradient-to-br from-amber-500 to-rose-600 text-white shadow-amber-500/25',
    badge: 'Command / Query',
  },
  clean_architecture: {
    icon: ShieldCheck,
    gradient: 'bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-emerald-500/25',
    badge: 'Hexagonal Domain',
  },
  edge_computing: {
    icon: Globe2,
    gradient: 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-orange-500/25',
    badge: 'Sub-30ms Global',
  },
  service_mesh: {
    icon: Workflow,
    gradient: 'bg-gradient-to-br from-blue-500 to-indigo-700 text-white shadow-blue-500/25',
    badge: 'Zero-Trust mTLS',
  },
  monolith: {
    icon: Layers,
    gradient: 'bg-gradient-to-br from-slate-500 to-zinc-700 text-white shadow-slate-500/25',
    badge: 'Single Unit',
  },
  modular_monolith: {
    icon: Boxes,
    gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25',
    badge: 'Structured',
  },
  microservices: {
    icon: Network,
    gradient: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/25',
    badge: 'Distributed',
  },
  serverless: {
    icon: Zap,
    gradient: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/25',
    badge: 'Auto-Scaling',
  },
  event_driven: {
    icon: Radio,
    gradient: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-rose-500/25',
    badge: 'Async Streaming',
  },
};

export function StepArchitecture() {
  const { config, updateConfig } = useConfigStore();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-content-primary tracking-tight">
          How should your system be structured?
        </h2>
        <p className="mt-1 text-sm text-content-secondary">
          Choose an architectural topology or let the AI engine determine the best fit for your requirements.
        </p>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {ARCHITECTURE_STYLES.map((style, index) => {
          const isSelected = config.architecture === style.id;
          const conf = styleIcons[style.id] ?? {
            icon: Boxes,
            gradient: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white',
            badge: 'Pattern',
          };
          const Icon = conf.icon;

          return (
            <motion.button
              key={style.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              whileHover={{ y: -3, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateConfig({ architecture: style.id as ArchitectureStyle })}
              className={cn(
                'group relative flex flex-col gap-3.5 rounded-2xl border p-5 text-left transition-all duration-200 overflow-hidden',
                isSelected
                  ? 'border-accent-500 bg-accent-500/10 shadow-[0_0_24px_rgba(6,182,212,0.2)]'
                  : 'border-border bg-surface-elevated hover:border-border-strong hover:bg-surface-overlay',
              )}
            >
              {isSelected && (
                <motion.div
                  layoutId="arch-selected"
                  className="absolute -inset-px rounded-2xl border-2 border-accent-500/80 pointer-events-none"
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                />
              )}

              {/* Top row with icon & badge */}
              <div className="flex items-center justify-between">
                <div
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 shadow-sm',
                    isSelected
                      ? conf.gradient
                      : 'bg-surface-inset text-content-secondary border border-border/80 group-hover:border-accent-500/30 group-hover:text-content-primary',
                  )}
                >
                  <Icon size={20} />
                </div>

                <span className="rounded-full border border-border bg-surface-inset px-2.5 py-0.5 text-[10px] font-mono font-medium text-content-muted">
                  {conf.badge}
                </span>
              </div>

              <div>
                <span className="text-sm font-bold text-content-primary group-hover:text-accent-400 transition-colors">
                  {style.label}
                </span>
                <p className="mt-1 text-xs text-content-secondary line-clamp-2 leading-relaxed">
                  {style.description}
                </p>
              </div>

              {style.id === 'auto' ? (
                <div className="flex items-center gap-2 rounded-xl bg-accent-500/10 px-3 py-2 text-accent-500 border border-accent-500/20">
                  <Sparkles size={14} className="animate-pulse" />
                  <span className="text-xs font-medium">Auto-selects optimal balance</span>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5 pt-1 border-t border-border/60">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-content-muted">Best for</span>
                    <span className="text-content-secondary font-medium truncate max-w-[140px]">{style.bestFor}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-content-muted">Complexity</span>
                    <span className="text-content-secondary font-medium">{style.complexity} / 5</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-content-muted">Scalability</span>
                    <span className="text-content-secondary font-medium">{style.scalability} / 100</span>
                  </div>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {config.architecture === 'auto' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-center gap-3 rounded-2xl border border-accent-500/30 bg-accent-500/5 px-5 py-3.5"
          >
            <Sparkles size={20} className="text-accent-500 animate-pulse shrink-0" />
            <p className="text-sm text-content-secondary">
              <span className="font-bold text-content-primary">Intelligent Auto Mode:</span> The engine will evaluate domain coupling, data access patterns, and team concurrency to generate the ideal hybrid structure.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
