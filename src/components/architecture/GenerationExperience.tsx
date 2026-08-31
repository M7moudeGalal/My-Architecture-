import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import {
  Search, Layers, Network, Cloud, ShieldCheck, Gauge, Boxes,
  AlertCircle, type LucideIcon,
} from 'lucide-react';
import { useArchitecture, GENERATION_STAGES } from '@/hooks/useArchitecture';
import { Button } from '@/components/ui/Button';
import { AnimatedGrid } from '@/components/layout/AnimatedGrid';
import { cn } from '@/utils/cn';

const stageIcons: Record<string, LucideIcon> = {
  analyzing: Search,
  detecting: Layers,
  selecting: Network,
  mapping: Cloud,
  validating: ShieldCheck,
  calculating: Gauge,
  building: Boxes,
};

export function GenerationExperience() {
  const { generationStage, generationError, resetGeneration } = useArchitecture();
  const navigate = useNavigate();

  const currentStageIndex = GENERATION_STAGES.findIndex((s) => s.id === generationStage);
  const isComplete = generationStage === 'complete';
  const isError = generationStage === 'error';

  useEffect(() => {
    if (isComplete) {
      const timer = setTimeout(() => {
        // Stay on the architecture page; the canvas will render
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isComplete]);

  if (isError) {
    return (
      <div className="relative flex min-h-[80vh] items-center justify-center px-4">
        <AnimatedGrid />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 max-w-md rounded-2xl border border-error/30 bg-surface-elevated p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-error/10"
          >
            <AlertCircle size={28} className="text-error" />
          </motion.div>
          <h2 className="text-lg font-semibold text-content-primary">Generation Failed</h2>
          <p className="mt-2 text-sm text-content-secondary">{generationError}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="secondary" onClick={() => navigate('/create')}>
              Adjust Configuration
            </Button>
            <Button onClick={() => resetGeneration()}>
              Try Again
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[80vh] items-center justify-center px-4">
      <AnimatedGrid />

      <div className="relative z-10 w-full max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-surface-elevated p-8 shadow-elevated"
        >
          <div className="mb-8 text-center">
            <motion.div
              animate={isComplete ? { scale: [1, 1.2, 1] } : { rotate: 360 }}
              transition={isComplete ? { duration: 0.5 } : { repeat: Infinity, duration: 3, ease: 'linear' }}
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-500/10"
            >
              <Boxes size={32} className="text-accent-500" />
            </motion.div>
            <h2 className="text-xl font-semibold text-content-primary">
              {isComplete ? 'Architecture Ready' : 'Designing your architecture'}
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              {isComplete ? 'Loading the interactive canvas...' : 'The engine is analyzing your requirements.'}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {GENERATION_STAGES.map((stage, index) => {
              const Icon = stageIcons[stage.id] ?? Search;
              const isPast = index < currentStageIndex;
              const isCurrent = index === currentStageIndex && !isComplete;
              const isDone = isComplete || isPast;

              return (
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border px-4 py-3 transition-all',
                    isCurrent && 'border-accent-500/30 bg-accent-500/5',
                    isDone && 'border-success/20 bg-success/5',
                    !isCurrent && !isDone && 'border-border bg-surface opacity-50',
                  )}
                >
                  <div className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                    isCurrent && 'bg-accent-500/10',
                    isDone && 'bg-success/10',
                    !isCurrent && !isDone && 'bg-surface-inset',
                  )}>
                    <Icon
                      size={16}
                      className={cn(
                        isCurrent && 'text-accent-500',
                        isDone && 'text-success',
                        !isCurrent && !isDone && 'text-content-muted',
                      )}
                    />
                  </div>
                  <span className={cn(
                    'flex-1 text-sm font-medium transition-colors',
                    isCurrent && 'text-content-primary',
                    isDone && 'text-content-secondary',
                    !isCurrent && !isDone && 'text-content-muted',
                  )}>
                    {stage.label}
                  </span>
                  {isCurrent && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="h-4 w-4 rounded-full border-2 border-accent-500 border-t-transparent"
                    />
                  )}
                  {isDone && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="h-4 w-4 rounded-full bg-success"
                    />
                  )}
                </motion.div>
              );
            })}
          </div>

          {!isComplete && (
            <div className="mt-6 h-1 overflow-hidden rounded-full bg-surface-inset">
              <motion.div
                className="h-full bg-accent-500"
                initial={{ width: '0%' }}
                animate={{ width: `${((currentStageIndex + 1) / GENERATION_STAGES.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
