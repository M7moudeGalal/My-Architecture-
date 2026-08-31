import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/utils/cn';
import type { ReactNode } from 'react';

interface CardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  interactive?: boolean;
  selected?: boolean;
  className?: string;
}

export function Card({
  children,
  interactive = false,
  selected = false,
  className,
  ...props
}: CardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={cn(
        'rounded-xl border bg-surface-elevated',
        selected
          ? 'border-accent-500 shadow-glow'
          : 'border-border',
        interactive && !selected && 'hover:border-border-strong cursor-pointer',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
