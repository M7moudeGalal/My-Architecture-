import { memo } from 'react';
import {
  getBezierPath,
  getStraightPath,
  getSmoothStepPath,
  EdgeLabelRenderer,
  type EdgeProps,
} from 'reactflow';
import { AlertTriangle, Unlock } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { FreeEdgeData } from '@/types/freeWorkspace';

const PROTOCOL_COLORS: Record<string, string> = {
  HTTPS: '#06b6d4',
  REST: '#38bdf8',
  gRPC: '#818cf8',
  WebSocket: '#a855f7',
  SQL: '#10b981',
  Cache: '#f59e0b',
  Kafka: '#f43f5e',
  Event: '#ec4899',
  Vector: '#6366f1',
  Storage: '#14b8a6',
  Custom: '#94a3b8',
};

function FreeCustomEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  data,
  selected,
  markerEnd,
}: EdgeProps<FreeEdgeData>) {
  const styleType = data?.styleType || 'bezier';

  let edgePath = '';
  let labelX = 0;
  let labelY = 0;

  if (styleType === 'straight') {
    [edgePath, labelX, labelY] = getStraightPath({
      sourceX,
      sourceY,
      targetX,
      targetY,
    });
  } else if (styleType === 'step' || styleType === 'smoothstep') {
    [edgePath, labelX, labelY] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: 12,
    });
  } else {
    [edgePath, labelX, labelY] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    });
  }

  const protocol = data?.protocol || 'REST';
  const label = data?.label || protocol;
  const isWarning = !!data?.isWarning;
  const isOverride = !!data?.is_user_override;
  const warningReason = data?.warningReason;

  const strokeColor = isOverride
    ? '#f59e0b'
    : isWarning
    ? '#f59e0b'
    : data?.stroke || PROTOCOL_COLORS[protocol] || '#06b6d4';
  const strokeWidth = data?.strokeWidth || (selected ? 2.5 : 1.75);

  const titleText = String(warningReason || (isOverride ? 'Manual User Override' : (typeof label === 'string' ? label : protocol)));

  const isAnimated = data?.animated !== false; // Default traffic flow animation on active edges

  return (
    <>
      {/* Base Background Path */}
      <path
        id={id}
        style={{
          ...style,
          stroke: strokeColor,
          strokeWidth,
          strokeOpacity: isAnimated ? 0.35 : 1,
          strokeDasharray: isOverride ? '4,4' : data?.strokeDasharray,
        }}
        className={cn(
          'react-flow__edge-path transition-all duration-150',
          selected && 'filter drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]'
        )}
        d={edgePath}
        markerEnd={markerEnd}
      />

      {/* Animated Glowing Traffic Flow Beam */}
      {isAnimated && (
        <path
          d={edgePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth={(typeof strokeWidth === 'number' ? strokeWidth : 2) + 0.5}
          className="animate-dash pointer-events-none"
          style={{
            filter: `drop-shadow(0 0 3px ${strokeColor})`,
          }}
        />
      )}

      {/* High-Tech Flowing Data Packet Particle */}
      {isAnimated && (
        <circle
          r="3"
          fill={strokeColor}
          className="pointer-events-none"
          style={{
            filter: `drop-shadow(0 0 6px ${strokeColor})`,
          }}
        >
          <animateMotion
            dur="2.2s"
            repeatCount="indefinite"
            path={edgePath}
            keyPoints="0;1"
            keyTimes="0;1"
          />
        </circle>
      )}

      {/* Interactive Label Badge */}
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className={cn(
            'group/badge flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium shadow-md backdrop-blur-md transition-all cursor-pointer',
            isOverride
              ? 'border-amber-500/60 bg-amber-950/90 text-amber-300 ring-1 ring-amber-400/40'
              : isWarning
              ? 'border-amber-500/50 bg-amber-950/80 text-amber-200'
              : selected
              ? 'border-cyan-400 bg-cyan-950 text-cyan-200 ring-2 ring-cyan-400/40'
              : 'border-border bg-slate-900/90 text-slate-300 hover:border-cyan-500/50 hover:text-white'
          )}
          title={titleText}
        >
          {isOverride ? (
            <Unlock size={10} className="text-amber-400" />
          ) : isWarning ? (
            <AlertTriangle size={10} className="text-amber-400" />
          ) : (
            <span
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ background: strokeColor, boxShadow: `0 0 6px ${strokeColor}` }}
            />
          )}
          <span className="truncate max-w-[140px]">{isOverride ? 'OVERRIDE' : (typeof label === 'string' ? label : protocol)}</span>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export const FreeCustomEdge = memo(FreeCustomEdgeComponent);
