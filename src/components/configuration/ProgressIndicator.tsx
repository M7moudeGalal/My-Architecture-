import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ProgressIndicatorProps {
  steps: string[];
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function ProgressIndicator({ steps, currentStep, onStepClick }: ProgressIndicatorProps) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
      {steps.map((step, index) => {
        const isComplete = index < currentStep;
        const isCurrent = index === currentStep;
        const isClickable = onStepClick && index <= currentStep;

        return (
          <div key={step} className="flex items-center gap-1">
            <button
              onClick={() => isClickable && onStepClick(index)}
              disabled={!isClickable}
              className={cn(
                'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                isCurrent && 'text-content-primary',
                isComplete && 'text-content-secondary hover:text-content-primary',
                !isComplete && !isCurrent && 'text-content-muted',
                isClickable && 'cursor-pointer',
                !isClickable && 'cursor-default',
              )}
            >
              <div
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full border text-[10px] transition-all',
                  isComplete && 'border-accent-500 bg-accent-500 text-white',
                  isCurrent && 'border-accent-500 text-accent-500',
                  !isComplete && !isCurrent && 'border-border text-content-muted',
                )}
              >
                {isComplete ? <Check size={11} /> : index + 1}
              </div>
              <span className="hidden sm:inline">{step}</span>
            </button>
            {index < steps.length - 1 && (
              <div className="h-px w-4 bg-border sm:w-6">
                {isComplete && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    className="h-full bg-accent-500"
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
