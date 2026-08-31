import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Sparkles,
  ShieldCheck,
  Zap,
  Layers,
  Network,
  Cpu,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface GenoScanMotionGraphicProps {
  nodeCount: number;
  edgeCount: number;
  onComplete?: () => void;
}

const SCAN_STEPS = [
  {
    id: 1,
    title: 'Topological Component Discovery',
    detail: 'Parsing node categories, layers, and service boundaries',
    icon: Layers,
    color: '#06b6d4', // Cyan
  },
  {
    id: 2,
    title: 'Protocol & Zero-Trust Boundary Audit',
    detail: 'Inspecting SQL, REST, Kafka, and ingress credentials',
    icon: ShieldCheck,
    color: '#818cf8', // Indigo
  },
  {
    id: 3,
    title: 'SPOF & Cascading Latency Simulation',
    detail: 'Analyzing database fan-in and bottleneck bottlenecks',
    icon: Zap,
    color: '#f59e0b', // Amber
  },
  {
    id: 4,
    title: 'Grounding Deterministic Intelligence',
    detail: 'Synthesizing verified architecture patterns without hallucination',
    icon: Sparkles,
    color: '#a855f7', // Purple
  },
];

export function GenoScanMotionGraphic({
  nodeCount,
  edgeCount,
  onComplete,
}: GenoScanMotionGraphicProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(10);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < SCAN_STEPS.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 550);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + Math.floor(Math.random() * 8) + 4;
      });
    }, 100);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-slate-950 via-slate-900 to-cyan-950/40 p-6 shadow-2xl backdrop-blur-xl">
      {/* Background Cyber Grid & Glow Particles */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(6,182,212,0.15),transparent_60%)] pointer-events-none" />
      <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

      {/* Center 3D Orbital Hologram Reactor */}
      <div className="relative my-4 flex h-48 w-48 items-center justify-center">
        {/* Outer Pulsing Glow Ring */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 rounded-full border border-cyan-500/30 bg-cyan-500/5 shadow-[0_0_30px_rgba(6,182,212,0.2)]"
        />

        {/* Outer Rotating Segmented Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-2 rounded-full border-2 border-dashed border-cyan-400/40"
        />

        {/* Middle Counter-Rotating Sci-Fi Ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-6 rounded-full border border-t-2 border-r-2 border-transparent border-t-indigo-400/80 border-r-cyan-400/80"
        />

        {/* Radar Sweeping Conic Beam */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-4 rounded-full pointer-events-none"
          style={{
            background: 'conic-gradient(from 0deg, transparent 0deg, transparent 270deg, rgba(6,182,212,0.35) 360deg)',
          }}
        />

        {/* Orbiting Cyber Node Particles */}
        {[0, 60, 120, 180, 240, 300].map((deg, i) => (
          <motion.div
            key={deg}
            animate={{ rotate: 360 }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'linear',
              delay: i * 0.1,
            }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div
              className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#06b6d4]"
              style={{
                transform: `rotate(${deg}deg) translate(80px) rotate(-${deg}deg)`,
              }}
            />
          </motion.div>
        ))}

        {/* Core AI Hologram Orb */}
        <motion.div
          animate={{
            scale: [0.95, 1.05, 0.95],
            boxShadow: [
              '0 0 20px rgba(6,182,212,0.4)',
              '0 0 40px rgba(129,140,248,0.7)',
              '0 0 20px rgba(6,182,212,0.4)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-cyan-300/60 bg-gradient-to-tr from-cyan-600 via-indigo-600 to-purple-600 shadow-2xl text-white"
        >
          <Bot size={34} className="animate-pulse drop-shadow-md" />
        </motion.div>
      </div>

      {/* Main Title & Canvas Telemetry */}
      <div className="text-center z-10 space-y-1">
        <motion.h4
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-base font-bold bg-gradient-to-r from-cyan-300 via-indigo-200 to-purple-300 bg-clip-text text-transparent"
        >
          Geno Neural Review in Progress
        </motion.h4>
        <p className="text-[11px] font-mono text-content-tertiary">
          Analyzing {nodeCount} visual nodes &bull; {edgeCount} active flow connectors
        </p>
      </div>

      {/* Neon Progress Bar */}
      <div className="w-full mt-4 space-y-1.5 z-10">
        <div className="flex items-center justify-between text-[10px] font-mono text-content-tertiary">
          <span className="text-cyan-400 font-semibold flex items-center gap-1">
            <Activity size={11} className="animate-spin" /> Deep Diagnostic Audit
          </span>
          <span>{Math.min(progress, 100)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80 border border-slate-700/50">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 0.15 }}
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 shadow-[0_0_12px_rgba(6,182,212,0.8)]"
          />
        </div>
      </div>

      {/* Step-by-Step Live Telemetry Readout */}
      <div className="w-full mt-4 space-y-2 z-10">
        {SCAN_STEPS.map((step, idx) => {
          const isDone = idx < currentStepIndex || progress === 100;
          const isCurrent = idx === currentStepIndex && progress < 100;
          const isPending = idx > currentStepIndex && progress < 100;
          const StepIcon = step.icon;

          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={cn(
                'flex items-center gap-3 rounded-xl border p-2.5 transition-all',
                isCurrent &&
                  'border-cyan-500/50 bg-cyan-950/40 shadow-[0_0_15px_rgba(6,182,212,0.15)] ring-1 ring-cyan-400/30',
                isDone && 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300',
                isPending && 'border-border/40 bg-surface-card/30 opacity-40'
              )}
            >
              <div
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs',
                  isDone && 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
                  isCurrent && 'border-cyan-400 bg-cyan-500/20 text-cyan-300 animate-pulse',
                  isPending && 'border-border bg-surface-inset text-content-muted'
                )}
              >
                {isDone ? (
                  <CheckCircle2 size={14} className="text-emerald-400" />
                ) : (
                  <StepIcon size={14} />
                )}
              </div>

              <div className="min-w-0 flex-1 text-left">
                <p
                  className={cn(
                    'text-xs font-semibold truncate',
                    isCurrent && 'text-cyan-200',
                    isDone && 'text-content-primary',
                    isPending && 'text-content-muted'
                  )}
                >
                  {step.title}
                </p>
                <p className="text-[10px] text-content-tertiary truncate">{step.detail}</p>
              </div>

              {isCurrent && (
                <span className="shrink-0 text-[10px] font-mono text-cyan-400 font-bold animate-pulse">
                  SCANNING
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Cyber Wave Equalizer Spectrum */}
      <div className="mt-4 flex items-center justify-center gap-1 h-5 z-10">
        {Array.from({ length: 16 }).map((_, i) => (
          <motion.div
            key={i}
            animate={{
              height: [
                `${Math.max(4, Math.random() * 20)}px`,
                `${Math.max(4, Math.random() * 20)}px`,
                `${Math.max(4, Math.random() * 20)}px`,
              ],
            }}
            transition={{
              duration: 0.4 + (i % 4) * 0.1,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
            className="w-1 rounded-full bg-cyan-400/70"
          />
        ))}
      </div>
    </div>
  );
}
