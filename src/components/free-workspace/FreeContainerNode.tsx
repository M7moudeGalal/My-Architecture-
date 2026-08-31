import { memo, useCallback } from 'react';
import { NodeResizer, Handle, Position, type NodeProps, type ResizeParams } from 'reactflow';
import { Cloud, Network, Ship, Layers, Shield, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { FreeNodeData } from '@/types/freeWorkspace';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';

const CONTAINER_ICONS: Record<string, typeof Cloud> = {
  vpc: Cloud,
  subnet: Network,
  cluster: Ship,
  region: Cloud,
  domain: Layers,
  'security-group': Shield,
  'generic-group': Layers,
};

function FreeContainerNodeComponent({ id, data, selected }: NodeProps<FreeNodeData>) {
  const updateNodeData = useFreeWorkspaceStore((s) => s.updateNodeData);

  const containerType = data.containerType || 'generic-group';
  const IconComponent = CONTAINER_ICONS[containerType] || Layers;
  const isCollapsed = !!data.isCollapsed;

  const toggleCollapse = () => {
    updateNodeData(id, { isCollapsed: !isCollapsed });
  };

  const onResize = useCallback(
    (_: unknown, params: ResizeParams) => {
      updateNodeData(id, { width: params.width, height: params.height });
    },
    [id, updateNodeData]
  );

  const customStyle = data.style || {};
  const bg = customStyle.background || 'rgba(6, 182, 212, 0.04)';
  const borderColor = customStyle.borderColor || (selected ? '#06b6d4' : 'rgba(6, 182, 212, 0.4)');
  const width = data.width || 380;
  const height = isCollapsed ? 48 : (data.height || 240);

  return (
    <div
      className={cn(
        'group relative rounded-2xl border-2 transition-all duration-150 backdrop-blur-[2px]',
        selected ? 'border-cyan-400 ring-4 ring-cyan-500/20 shadow-lg shadow-cyan-500/10' : 'border-dashed',
        isCollapsed ? 'min-h-[48px]' : 'min-h-[140px] min-w-[220px]'
      )}
      style={{
        width,
        height,
        background: bg,
        borderColor: borderColor,
      }}
    >
      {/* 4 Multi-directional Connection Handles */}
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400 opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
      />
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400 opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400 opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-cyan-400 opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
      />

      {/* Resizer when selected */}
      <NodeResizer
        isVisible={selected && !isCollapsed}
        minWidth={220}
        minHeight={120}
        onResize={onResize}
        handleStyle={{ width: 9, height: 9, borderRadius: 2, background: '#06b6d4' }}
        lineStyle={{ border: '1px solid #06b6d4' }}
      />

      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-border/40 bg-surface-elevated/80 px-3.5 py-2 rounded-t-2xl backdrop-blur-md">
        <div className="flex items-center gap-2">
          <IconComponent size={15} className="text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-content-primary">
            {data.name}
          </span>
          {data.subtitle && (
            <span className="text-[10px] text-content-tertiary">({data.subtitle})</span>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleCollapse();
          }}
          title={isCollapsed ? 'Expand Boundary' : 'Collapse Boundary'}
          className="rounded p-1 text-content-tertiary hover:bg-white/10 hover:text-content-primary"
        >
          {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      </div>

      {/* Container Body */}
      {!isCollapsed && (
        <div className="p-4 pointer-events-none">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-content-tertiary/40">
            {containerType} boundary
          </div>
        </div>
      )}
    </div>
  );
}

export const FreeContainerNode = memo(FreeContainerNodeComponent);
