import { useState } from 'react';
import {
  Network,
  Palette,
  Activity,
  Trash2,
  GitCommit,
  Layers,
} from 'lucide-react';
import type { FreeEdge, FreeEdgeData, EdgeStyleType } from '@/types/freeWorkspace';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';

interface EdgeInspectorProps {
  edge: FreeEdge;
}

const PROTOCOLS = [
  'HTTPS',
  'REST',
  'gRPC',
  'WebSocket',
  'SQL',
  'Cache',
  'Kafka',
  'Event',
  'Storage',
  'Vector',
  'Custom',
];

const PRESET_STROKE_COLORS = [
  '#06b6d4', // Cyan
  '#38bdf8', // Sky
  '#818cf8', // Indigo
  '#a855f7', // Purple
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#f43f5e', // Rose
  '#94a3b8', // Slate
];

export function EdgeInspector({ edge }: EdgeInspectorProps) {
  const updateEdgeData = useFreeWorkspaceStore((s) => s.updateEdgeData);
  const deleteSelected = useFreeWorkspaceStore((s) => s.deleteSelected);

  const data = edge.data || {};

  const handleUpdate = (updates: Partial<FreeEdgeData>) => {
    updateEdgeData(edge.id, updates);
  };

  return (
    <div className="space-y-4 p-4 text-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-1.5">
          <GitCommit size={14} className="text-cyan-400" />
          <span className="font-semibold text-content-primary">Connector Properties</span>
        </div>
        <button
          onClick={deleteSelected}
          title="Delete Connection"
          className="rounded p-1.5 text-rose-400 hover:bg-rose-500/20 transition-all"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Protocol & Label */}
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
            Communication Protocol
          </label>
          <select
            value={data.protocol || 'REST'}
            onChange={(e) => {
              const protocol = e.target.value;
              handleUpdate({ protocol, label: data.label === data.protocol ? protocol : data.label });
            }}
            className="w-full rounded-lg border border-border bg-surface-inset px-2.5 py-1.5 text-xs text-content-primary outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
          >
            {PROTOCOLS.map((p) => (
              <option key={p} value={p} className="bg-surface-elevated text-content-primary">
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
            Edge Label
          </label>
          <input
            type="text"
            value={data.label || ''}
            onChange={(e) => handleUpdate({ label: e.target.value })}
            placeholder="e.g. HTTPS / REST or Stream Events"
            className="w-full rounded-lg border border-border bg-surface-inset px-2.5 py-1.5 text-xs text-content-primary placeholder:text-content-muted outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
          />
        </div>
      </div>

      {/* Path Style & Direction */}
      <div className="space-y-3 border-t border-border pt-3">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
          <Layers size={12} />
          <span>Connector Geometry</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[10px] text-content-tertiary">Line Type</label>
            <select
              value={data.styleType || 'bezier'}
              onChange={(e) => handleUpdate({ styleType: e.target.value as EdgeStyleType })}
              className="w-full rounded-lg border border-border bg-surface-inset px-2 py-1 text-xs text-content-primary outline-none focus:border-cyan-400"
            >
              <option value="bezier" className="bg-surface-elevated text-content-primary">Smooth Bezier</option>
              <option value="step" className="bg-surface-elevated text-content-primary">Step / Orthogonal</option>
              <option value="straight" className="bg-surface-elevated text-content-primary">Straight Line</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] text-content-tertiary">Thickness</label>
            <select
              value={data.strokeWidth || 2}
              onChange={(e) => handleUpdate({ strokeWidth: Number(e.target.value) })}
              className="w-full rounded-lg border border-border bg-surface-inset px-2 py-1 text-xs text-content-primary outline-none focus:border-cyan-400"
            >
              <option value={1.5} className="bg-surface-elevated text-content-primary">1.5px Thin</option>
              <option value={2} className="bg-surface-elevated text-content-primary">2px Normal</option>
              <option value={3} className="bg-surface-elevated text-content-primary">3px Heavy</option>
            </select>
          </div>
        </div>

        {/* Animation & Dashed */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-content-secondary">
            <input
              type="checkbox"
              checked={!!data.animated}
              onChange={(e) => handleUpdate({ animated: e.target.checked })}
              className="rounded border-border bg-surface-inset text-cyan-400 focus:ring-0"
            />
            <span>Animated Traffic Flow</span>
          </label>
        </div>
      </div>

      {/* Stroke Color */}
      <div className="border-t border-border pt-3">
        <label className="mb-1.5 block text-[10px] text-content-tertiary">Line Color</label>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_STROKE_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => handleUpdate({ stroke: c })}
              className="h-5 w-5 rounded-md border border-white/20 transition-transform hover:scale-110 shadow-sm"
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
