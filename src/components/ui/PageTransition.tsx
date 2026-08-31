import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';

interface PageTransitionProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
}

export function PageTransition({ children, ...props }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function AnimatePageTransition({ children, show }: { children: ReactNode; show: boolean }) {
  return (
    <AnimatePresence mode="wait">
      {show && <PageTransition key="page">{children}</PageTransition>}
    </AnimatePresence>
  );
}
