import { motion } from 'framer-motion';
import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import {
  Monitor, Network, Boxes, Database, Zap, ListOrdered, HardDrive,
  Cloud, Ship, Box, Lock, Globe, ShieldCheck, Activity, BrainCircuit,
  Binary, Trash2, type LucideIcon,
} from 'lucide-react';
import type { ArchitectureNode, NodeCategory } from '@/types/architecture';
import { useArchitectureStore } from '@/store/architectureStore';
import { useToastStore } from '@/store/toastStore';
import { cn } from '@/utils/cn';

const categoryIcons: Record<NodeCategory, LucideIcon> = {
  client: Monitor,
  gateway: Network,
  service: Boxes,
  database: Database,
  vector_db: Binary,
  cache: Zap,
  queue: ListOrdered,
  storage: HardDrive,
  cloud: Cloud,
  kubernetes: Ship,
  container: Box,
  auth: Lock,
  external: Globe,
  security: ShieldCheck,
  observability: Activity,
  ai_model: BrainCircuit,
};

const statusColors = {
  valid: 'text-success',
  warning: 'text-warning',
  conflict: 'text-error',
};

const categoryColors: Record<NodeCategory, string> = {
  client: 'bg-info/10 text-info',
  gateway: 'bg-accent-500/10 text-accent-500',
  service: 'bg-accent-400/10 text-accent-400',
  database: 'bg-success/10 text-success',
  vector_db: 'bg-violet-500/10 text-violet-400',
  cache: 'bg-warning/10 text-warning',
  queue: 'bg-warning/10 text-warning',
  storage: 'bg-info/10 text-info',
  cloud: 'bg-surface-inset text-content-secondary',
  kubernetes: 'bg-accent-600/10 text-accent-600',
  container: 'bg-accent-600/10 text-accent-600',
  auth: 'bg-error/10 text-error',
  external: 'bg-surface-inset text-content-muted',
  security: 'bg-rose-500/10 text-rose-400',
  observability: 'bg-violet-500/10 text-violet-400',
  ai_model: 'bg-cyan-500/10 text-cyan-400',
};

export interface ArchitectureNodeData {
  node: ArchitectureNode;
  isSelected: boolean;
  isHighlighted: boolean;
  isChanged: boolean;
  isAdded: boolean;
  isRemoved: boolean;
  [key: string]: unknown;
}

function ArchitectureNodeComponent({ data, selected }: NodeProps<ArchitectureNodeData>) {
  const { node, isHighlighted, isChanged, isAdded, isRemoved } = data;
  const Icon = categoryIcons[node.category] ?? Box;
  const statusColor = statusColors[node.status];
  const catColor = categoryColors[node.category] ?? 'bg-surface-inset text-content-secondary';

  const borderClass = isAdded
    ? 'border-success shadow-[0_0_15px_rgba(34,197,94,0.3)] ring-1 ring-success/50'
    : isRemoved
      ? 'border-error opacity-60 line-through ring-1 ring-error/50'
      : isChanged
        ? 'border-warning shadow-[0_0_15px_rgba(245,158,11,0.3)] ring-1 ring-warning/50'
        : selected || data.isSelected
          ? 'border-accent-500 shadow-[0_0_20px_rgba(6,182,212,0.4)] ring-2 ring-accent-500'
          : isHighlighted
            ? 'border-accent-400 ring-1 ring-accent-400/50'
            : 'border-border hover:border-accent-500/60 hover:shadow-md';

  return (
    <div className="relative">
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-surface !bg-accent-500"
      />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={cn(
          'w-64 rounded-2xl border bg-surface-elevated/95 p-3.5 backdrop-blur-md transition-all duration-200 cursor-pointer shadow-lg',
          borderClass,
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-xl', catColor)}>
              <Icon size={16} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-content-primary">{node.name}</p>
              <p className="truncate text-[11px] font-mono text-content-muted">{node.technology}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
            {(selected || data.isSelected) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const res = useArchitectureStore.getState().deleteNode(node.id);
                  if (res.success) {
                    useToastStore.getState().addToast('warning', `Removed ${node.name} (Press ctrl+z to undo)`);
                  }
                }}
                className="p-1 rounded-md text-content-muted hover:text-error hover:bg-error/10 transition-colors"
                title="Remove component (Press ctrl+z to undo)"
                aria-label="Remove component"
              >
                <Trash2 size={13} />
              </button>
            )}
            <div
              className={cn('h-2 w-2 rounded-full', {
                'bg-success shadow-[0_0_8px_rgba(34,197,94,0.8)]': node.status === 'valid',
                'bg-warning shadow-[0_0_8px_rgba(245,158,11,0.8)]': node.status === 'warning',
                'bg-error shadow-[0_0_8px_rgba(239,68,68,0.8)]': node.status === 'conflict',
              })}
            />
          </div>
        </div>

        {node.deployment && (
          <div className="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2 text-[10px] text-content-muted">
            <span className="truncate">{node.deployment}</span>
            <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-surface-inset">
              {node.category}
            </span>
          </div>
        )}
      </motion.div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-surface !bg-accent-500"
      />
    </div>
  );
}

export const ArchitectureNodeView = memo(ArchitectureNodeComponent);
