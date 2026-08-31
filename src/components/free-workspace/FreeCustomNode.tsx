import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import {
  Globe,
  Smartphone,
  Laptop,
  Cpu,
  Network,
  GitMerge,
  Zap,
  ShieldAlert,
  Box,
  Boxes,
  Cog,
  BoxSelect,
  Share2,
  Database,
  FileJson,
  TableProperties,
  BarChart3,
  Search,
  Binary,
  HardDrive,
  ListOrdered,
  Layers,
  Activity,
  Radio,
  ListFilter,
  BrainCircuit,
  Bot,
  Lock,
  Key,
  Gauge,
  Diamond,
  Square,
  Cloud,
  Type,
  Trash2,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import type { FreeNodeData } from '@/types/freeWorkspace';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';

const ICON_MAP: Record<string, typeof Box> = {
  Globe,
  Smartphone,
  Laptop,
  Cpu,
  Network,
  GitMerge,
  Zap,
  ShieldAlert,
  Box,
  Boxes,
  Cog,
  BoxSelect,
  Share2,
  Database,
  FileJson,
  TableProperties,
  BarChart3,
  Search,
  Binary,
  HardDrive,
  ListOrdered,
  Layers,
  Activity,
  Radio,
  ListFilter,
  BrainCircuit,
  Bot,
  Lock,
  Key,
  Gauge,
  Diamond,
  Square,
  Cloud,
  Type,
};

function FreeCustomNodeComponent({ id, data, selected }: NodeProps<FreeNodeData>) {
  const deleteSelected = useFreeWorkspaceStore((s) => s.deleteSelected);
  const setSelectedNodes = useFreeWorkspaceStore((s) => s.setSelectedNodes);

  const IconComponent = data.icon && ICON_MAP[data.icon] ? ICON_MAP[data.icon] : Box;
  const isLocked = !!data.isLocked;
  const shapeType = data.shapeType || 'component';

  const customStyle = data.style || {};
  const bg = customStyle.background || 'rgba(18, 18, 24, 0.92)';
  const borderColor = customStyle.borderColor || (selected ? '#06b6d4' : 'rgba(55, 55, 66, 0.8)');
  const textColor = customStyle.color || 'rgb(var(--content-primary))';

  // 1. Text Callout Shape
  if (shapeType === 'text') {
    return (
      <div
        className={cn(
          'group relative min-w-[140px] rounded-lg px-3 py-2 transition-all backdrop-blur-sm',
          selected ? 'ring-2 ring-cyan-400 bg-cyan-950/30' : 'hover:bg-surface-elevated/40'
        )}
        style={{ color: textColor }}
      >
        <Handle id="top" type="target" position={Position.Top} className="!h-2 !w-2 !border !border-surface !bg-cyan-400 opacity-0 group-hover:opacity-100" />
        <Handle id="left" type="target" position={Position.Left} className="!h-2 !w-2 !border !border-surface !bg-cyan-400 opacity-0 group-hover:opacity-100" />
        <div className="text-sm font-bold tracking-tight">{data.name}</div>
        {data.subtitle && <div className="text-xs text-content-secondary mt-0.5">{data.subtitle}</div>}
        <Handle id="right" type="source" position={Position.Right} className="!h-2 !w-2 !border !border-surface !bg-cyan-400 opacity-0 group-hover:opacity-100" />
        <Handle id="bottom" type="source" position={Position.Bottom} className="!h-2 !w-2 !border !border-surface !bg-cyan-400 opacity-0 group-hover:opacity-100" />
      </div>
    );
  }

  // 2. Diamond Decision Node
  if (shapeType === 'diamond') {
    return (
      <div className={cn('group relative flex h-32 w-32 items-center justify-center transition-all', selected && 'scale-105')}>
        <Handle id="top" type="target" position={Position.Top} className="!h-2.5 !w-2.5 !border !border-surface !bg-cyan-400" />
        <Handle id="left" type="target" position={Position.Left} className="!h-2.5 !w-2.5 !border !border-surface !bg-cyan-400" />
        <div
          className={cn(
            'flex h-24 w-24 rotate-45 flex-col items-center justify-center rounded-xl border p-2 shadow-xl backdrop-blur-md transition-all',
            selected ? 'border-cyan-400 ring-2 ring-cyan-400/40' : 'border-border'
          )}
          style={{ background: bg, borderColor }}
        >
          <div className="-rotate-45 text-center text-xs font-bold leading-tight" style={{ color: textColor }}>
            {data.name}
          </div>
        </div>
        <Handle id="right" type="source" position={Position.Right} className="!h-2.5 !w-2.5 !border !border-surface !bg-cyan-400" />
        <Handle id="bottom" type="source" position={Position.Bottom} className="!h-2.5 !w-2.5 !border !border-surface !bg-cyan-400" />
      </div>
    );
  }

  // 3. Cylinder Datastore Shape
  if (shapeType === 'cylinder') {
    return (
      <div
        className={cn(
          'group relative flex min-h-[110px] min-w-[140px] flex-col items-center justify-center rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-md transition-all',
          selected ? 'border-cyan-400 ring-2 ring-cyan-400/40' : 'border-border'
        )}
        style={{ background: bg, borderColor }}
      >
        <Handle id="top" type="target" position={Position.Top} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        <Handle id="left" type="target" position={Position.Left} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        
        {/* Top cylinder ellipse cap */}
        <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-full border border-cyan-500/40 bg-cyan-500/10 text-cyan-400">
          <Database size={15} />
        </div>
        <div className="text-center">
          <div className="text-xs font-bold" style={{ color: textColor }}>{data.name}</div>
          <div className="text-[10px] text-content-tertiary mt-0.5">{data.technology || 'Datastore'}</div>
        </div>

        <Handle id="right" type="source" position={Position.Right} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        <Handle id="bottom" type="source" position={Position.Bottom} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
      </div>
    );
  }

  // 4. Cloud Shape
  if (shapeType === 'cloud') {
    return (
      <div
        className={cn(
          'group relative flex min-h-[90px] min-w-[160px] flex-col items-center justify-center rounded-3xl border px-4 py-3 shadow-xl backdrop-blur-md transition-all',
          selected ? 'border-cyan-400 ring-2 ring-cyan-400/40' : 'border-border'
        )}
        style={{ background: bg, borderColor }}
      >
        <Handle id="top" type="target" position={Position.Top} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        <Handle id="left" type="target" position={Position.Left} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        
        <div className="flex items-center gap-2">
          <Cloud size={16} className="text-cyan-400" />
          <span className="text-xs font-bold" style={{ color: textColor }}>{data.name}</span>
        </div>
        {data.subtitle && <div className="text-[10px] text-content-tertiary mt-1">{data.subtitle}</div>}

        <Handle id="right" type="source" position={Position.Right} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        <Handle id="bottom" type="source" position={Position.Bottom} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
      </div>
    );
  }

  // 5. Generic Rectangle Block Shape
  if (shapeType === 'rectangle') {
    return (
      <div
        className={cn(
          'group relative flex min-h-[80px] min-w-[150px] flex-col items-center justify-center rounded-xl border p-3 shadow-xl backdrop-blur-md transition-all',
          selected ? 'border-cyan-400 ring-2 ring-cyan-400/40' : 'border-border'
        )}
        style={{ background: bg, borderColor }}
      >
        <Handle id="top" type="target" position={Position.Top} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        <Handle id="left" type="target" position={Position.Left} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        
        <div className="text-xs font-bold" style={{ color: textColor }}>{data.name}</div>
        {data.subtitle && <div className="text-[10px] text-content-tertiary mt-0.5">{data.subtitle}</div>}

        <Handle id="right" type="source" position={Position.Right} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
        <Handle id="bottom" type="source" position={Position.Bottom} className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400" />
      </div>
    );
  }

  // 6. Standard Architecture Component Card
  return (
    <div
      className={cn(
        'group relative min-w-[210px] max-w-[290px] rounded-xl border p-3.5 shadow-xl backdrop-blur-md transition-all duration-200',
        selected
          ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-surface shadow-cyan-500/20'
          : 'hover:border-slate-500',
        isLocked && 'opacity-90'
      )}
      style={{
        background: bg,
        borderColor: borderColor,
        borderWidth: customStyle.borderWidth ? `${customStyle.borderWidth}px` : undefined,
        borderRadius: customStyle.borderRadius ? `${customStyle.borderRadius}px` : undefined,
      }}
    >
      {/* 4 Multi-Directional Handles with explicit IDs */}
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400 transition-transform group-hover:scale-125"
      />
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400 transition-transform group-hover:scale-125"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400 transition-transform group-hover:scale-125"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400 transition-transform group-hover:scale-125"
      />

      {/* Header with Icon & Badges */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5"
            style={{ color: customStyle.iconColor || '#38bdf8' }}
          >
            <IconComponent size={17} />
          </div>
          <div className="min-w-0">
            <h4 className="truncate text-xs font-semibold tracking-tight" style={{ color: textColor }}>
              {data.name}
            </h4>
            {data.subtitle && (
              <p className="truncate text-[10px] text-content-tertiary">{data.subtitle}</p>
            )}
          </div>
        </div>

        {/* Cloud / Category Tag */}
        {data.cloudProvider && data.cloudProvider !== 'generic' && (
          <span className="shrink-0 rounded bg-cyan-950/80 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan-400 border border-cyan-800/60">
            {data.cloudProvider}
          </span>
        )}
      </div>

      {/* Technology / Deployment Footer */}
      {data.technology && (
        <div className="mt-2.5 flex items-center justify-between border-t border-border/40 pt-2 text-[10px] text-content-tertiary">
          <span className="truncate">{data.technology}</span>
          {data.environment && (
            <span className="rounded bg-white/5 px-1 py-0.2 text-[9px] uppercase tracking-wider text-content-secondary border border-border/40">
              {data.environment}
            </span>
          )}
        </div>
      )}

      {/* Hover Action: Quick Delete Button */}
      {selected && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedNodes([id]);
            deleteSelected();
          }}
          title="Delete (ctrl+z to undo)"
          className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-rose-500/50 bg-rose-950 text-rose-300 shadow hover:bg-rose-900"
        >
          <Trash2 size={10} />
        </button>
      )}
    </div>
  );
}

export const FreeCustomNode = memo(FreeCustomNodeComponent);
