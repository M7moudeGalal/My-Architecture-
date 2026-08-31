import { motion } from 'framer-motion';

export function AnimatedGrid({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ''}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="absolute inset-0 animated-grid-bg"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface" />
      <div className="absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-accent-500/5 blur-3xl" />
    </div>
  );
}
