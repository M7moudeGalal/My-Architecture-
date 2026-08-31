import { memo } from 'react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from 'reactflow';
import { getEdgeStyle } from '@/utils/graph';
import { cn } from '@/utils/cn';

function ArchitectureEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps) {
  const edgeType = (data?.type as string) ?? 'sync';
  const style = getEdgeStyle(edgeType as 'sync');

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetPosition,
    targetY,
  });

  const strokeColor = selected ? 'rgb(var(--accent-500))' : style.stroke;
  const isDashed = style.dashed;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: strokeColor,
          strokeWidth: selected ? 2.5 : 1.5,
          strokeOpacity: 0.4,
          strokeDasharray: isDashed ? '6 4' : undefined,
        }}
      />

      {/* Animated Glowing Traffic Flow Beam */}
      <path
        d={edgePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={selected ? 2.5 : 1.75}
        className="animate-dash pointer-events-none"
        style={{
          filter: `drop-shadow(0 0 4px ${strokeColor})`,
        }}
      />

      {/* Flowing Data Packet Particle */}
      <circle
        r="2.5"
        fill={strokeColor}
        className="pointer-events-none"
        style={{
          filter: `drop-shadow(0 0 5px ${strokeColor})`,
        }}
      >
        <animateMotion
          dur="2.5s"
          repeatCount="indefinite"
          path={edgePath}
          keyPoints="0;1"
          keyTimes="0;1"
        />
      </circle>

      <EdgeLabelRenderer>
        {data?.label && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'none',
            }}
            className="rounded bg-surface/90 backdrop-blur-sm border border-border px-1.5 py-0.5 text-[9px] font-mono text-content-muted shadow-sm"
          >
            {data.label as string}
          </div>
        )}
      </EdgeLabelRenderer>
    </>
  );
}

export const ArchitectureEdge = memo(ArchitectureEdgeComponent);
