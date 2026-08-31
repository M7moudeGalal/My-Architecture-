import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface SegmentedControlProps<T extends string> {
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div className={cn('inline-flex rounded-xl border border-border bg-surface-inset p-1', className)}>
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => onChange(option.id)}
          className="relative px-4 py-1.5 text-sm font-medium transition-colors rounded-lg"
        >
          {value === option.id && (
            <motion.div
              layoutId="segmented-active"
              className="absolute inset-0 rounded-lg bg-surface-overlay shadow-sm border border-border"
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            />
          )}
          <span
            className={cn(
              'relative z-10',
              value === option.id ? 'text-content-primary' : 'text-content-muted hover:text-content-secondary',
            )}
          >
            {option.label}
          </span>
        </button>
      ))}
    </div>
  );
}

interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  icon?: ReactNode;
  title: string;
  description?: string;
  className?: string;
  iconGradient?: string;
  badge?: string;
  children?: ReactNode;
}

export function OptionCard({
  selected,
  onClick,
  icon,
  title,
  description,
  className,
  iconGradient,
  badge,
  children,
}: OptionCardProps) {
  return (
    <motion.button
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        'group relative flex flex-col items-start gap-3.5 rounded-2xl border p-5 text-left transition-all duration-200 overflow-hidden',
        selected
          ? 'border-accent-500 bg-accent-500/10 shadow-[0_0_24px_rgba(6,182,212,0.2)]'
          : 'border-border bg-surface-elevated hover:border-border-strong hover:bg-surface-overlay',
        className,
      )}
    >
      {/* Glow highlight on selected */}
      {selected && (
        <motion.div
          layoutId="option-selected"
          className="absolute -inset-px rounded-2xl border-2 border-accent-500/80 pointer-events-none"
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
        />
      )}

      {/* Top row with Icon & Badge */}
      <div className="flex w-full items-center justify-between">
        {icon && (
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 shadow-sm',
              iconGradient ??
                (selected
                  ? 'bg-gradient-to-br from-accent-500 to-accent-600 text-white shadow-accent-500/25'
                  : 'bg-surface-inset text-content-secondary border border-border/80 group-hover:border-accent-500/30 group-hover:text-content-primary'),
            )}
          >
            {icon}
          </div>
        )}

        {badge && (
          <span className="rounded-full border border-border bg-surface-inset px-2.5 py-0.5 text-[10px] font-mono font-medium text-content-muted">
            {badge}
          </span>
        )}
      </div>

      <div className="relative z-10 w-full">
        <div className="text-sm font-bold text-content-primary tracking-tight group-hover:text-accent-400 transition-colors">
          {title}
        </div>
        {description && (
          <div className="mt-1 text-xs text-content-secondary leading-relaxed">
            {description}
          </div>
        )}
      </div>
      {children}
    </motion.button>
  );
}


interface ChipProps {
  selected: boolean;
  onClick: () => void;
  label: string;
  icon?: ReactNode;
}

export function Chip({ selected, onClick, label, icon }: ChipProps) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-all duration-150',
        selected
          ? 'border-accent-500 bg-accent-500/10 text-accent-500'
          : 'border-border bg-surface-elevated text-content-secondary hover:border-border-strong hover:text-content-primary',
      )}
    >
      {icon}
      {label}
    </motion.button>
  );
}
