import { useState } from 'react';
import {
  Palette,
  Trash2,
  Copy,
  Lock,
  Unlock,
  Sliders,
  Maximize2,
} from 'lucide-react';
import type { FreeNode, FreeNodeData, FreeNodeStyle } from '@/types/freeWorkspace';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';

interface NodeInspectorProps {
  node: FreeNode;
}

const PRESET_COLORS = [
  '#0f172a', // Slate Dark
  '#022c22', // Emerald Dark
  '#172554', // Blue Dark
  '#1e1b4b', // Indigo Dark
  '#311042', // Purple Dark
  '#3f1d24', // Rose Dark
  '#2a1b02', // Amber Dark
  '#042f2e', // Cyan Dark
];

const PRESET_BORDER_COLORS = [
  '#334155', // Slate
  '#06b6d4', // Cyan
  '#38bdf8', // Sky
  '#10b981', // Emerald
  '#818cf8', // Indigo
  '#a855f7', // Purple
  '#f59e0b', // Amber
  '#f43f5e', // Rose
];

export function NodeInspector({ node }: NodeInspectorProps) {
  const updateNodeData = useFreeWorkspaceStore((s) => s.updateNodeData);
  const duplicateSelected = useFreeWorkspaceStore((s) => s.duplicateSelected);
  const deleteSelected = useFreeWorkspaceStore((s) => s.deleteSelected);
  const lockNode = useFreeWorkspaceStore((s) => s.lockNode);

  const data = node.data;
  const style = data.style || {};
  const isContainer = data.category === 'container' || data.shapeType === 'container';

  const handleTextChange = (field: keyof FreeNodeData, val: unknown) => {
    updateNodeData(node.id, { [field]: val });
  };

  const handleStyleChange = (styleUpdates: Partial<FreeNodeStyle>) => {
    updateNodeData(node.id, {
      style: { ...style, ...styleUpdates },
    });
  };

  return (
    <div className="space-y-4 p-4 text-xs">
      {/* Quick Action Header */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-semibold text-content-primary truncate max-w-[140px]">
            {data.name}
          </span>
          <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan-400 border border-cyan-500/20">
            {data.category}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => lockNode(node.id)}
            title={data.isLocked ? 'Unlock Component' : 'Lock Component'}
            className="rounded p-1.5 text-content-tertiary hover:bg-surface-elevated hover:text-content-primary transition-all"
          >
            {data.isLocked ? <Lock size={13} className="text-amber-400" /> : <Unlock size={13} />}
          </button>
          <button
            onClick={duplicateSelected}
            title="Duplicate (ctrl+d)"
            className="rounded p-1.5 text-content-tertiary hover:bg-surface-elevated hover:text-content-primary transition-all"
          >
            <Copy size={13} />
          </button>
          <button
            onClick={deleteSelected}
            title="Delete (Delete / ctrl+z)"
            className="rounded p-1.5 text-rose-400 hover:bg-rose-500/20 transition-all"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Basic Properties */}
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
            Component Name
          </label>
          <input
            type="text"
            value={data.name}
            onChange={(e) => handleTextChange('name', e.target.value)}
            className="w-full rounded-lg border border-border bg-surface-inset px-2.5 py-1.5 text-xs text-content-primary placeholder:text-content-muted outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
            Subtitle / Spec
          </label>
          <input
            type="text"
            value={data.subtitle || ''}
            onChange={(e) => handleTextChange('subtitle', e.target.value)}
            placeholder="e.g. FastAPI / Next.js SPA"
            className="w-full rounded-lg border border-border bg-surface-inset px-2.5 py-1.5 text-xs text-content-primary placeholder:text-content-muted outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
          />
        </div>

        {!isContainer && (
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
              Technology Stack
            </label>
            <input
              type="text"
              value={data.technology || ''}
              onChange={(e) => handleTextChange('technology', e.target.value)}
              placeholder="e.g. PostgreSQL 16+"
              className="w-full rounded-lg border border-border bg-surface-inset px-2.5 py-1.5 text-xs text-content-primary placeholder:text-content-muted outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
              Cloud Provider
            </label>
            <select
              value={data.cloudProvider || 'generic'}
              onChange={(e) => handleTextChange('cloudProvider', e.target.value)}
              className="w-full rounded-lg border border-border bg-surface-inset px-2 py-1.5 text-xs text-content-primary outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
            >
              <option value="generic" className="bg-surface-elevated text-content-primary">Generic / Agnostic</option>
              <option value="aws" className="bg-surface-elevated text-content-primary">AWS</option>
              <option value="azure" className="bg-surface-elevated text-content-primary">Azure</option>
              <option value="gcp" className="bg-surface-elevated text-content-primary">GCP</option>
              <option value="on-prem" className="bg-surface-elevated text-content-primary">On-Premises</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
              Environment
            </label>
            <select
              value={data.environment || 'production'}
              onChange={(e) => handleTextChange('environment', e.target.value)}
              className="w-full rounded-lg border border-border bg-surface-inset px-2 py-1.5 text-xs text-content-primary outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
            >
              <option value="production" className="bg-surface-elevated text-content-primary">Production</option>
              <option value="staging" className="bg-surface-elevated text-content-primary">Staging</option>
              <option value="development" className="bg-surface-elevated text-content-primary">Development</option>
              <option value="edge" className="bg-surface-elevated text-content-primary">Edge</option>
            </select>
          </div>
        </div>

        {/* Container Dimension Controls */}
        {isContainer && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
                Width (px)
              </label>
              <input
                type="number"
                value={data.width || 380}
                onChange={(e) => handleTextChange('width', Math.max(200, Number(e.target.value)))}
                className="w-full rounded-lg border border-border bg-surface-inset px-2 py-1.5 text-xs text-content-primary outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
                Height (px)
              </label>
              <input
                type="number"
                value={data.height || 240}
                onChange={(e) => handleTextChange('height', Math.max(120, Number(e.target.value)))}
                className="w-full rounded-lg border border-border bg-surface-inset px-2 py-1.5 text-xs text-content-primary outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
              />
            </div>
          </div>
        )}
      </div>

      {/* Visual Styling */}
      <div className="space-y-3 border-t border-border pt-3">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
          <Palette size={12} />
          <span>Visual Styling</span>
        </div>

        {/* Card Fill Presets */}
        <div>
          <label className="mb-1.5 block text-[10px] text-content-tertiary">Card Background</label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => handleStyleChange({ background: c })}
                className="h-5 w-5 rounded-md border border-white/20 transition-transform hover:scale-110 shadow-sm"
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Border Color Presets */}
        <div>
          <label className="mb-1.5 block text-[10px] text-content-tertiary">Border & Accent Color</label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_BORDER_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => handleStyleChange({ borderColor: c, iconColor: c })}
                className="h-5 w-5 rounded-md border border-white/20 transition-transform hover:scale-110 shadow-sm"
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Border Width & Radius */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[10px] text-content-tertiary">Border Width</label>
            <select
              value={style.borderWidth || 1}
              onChange={(e) => handleStyleChange({ borderWidth: Number(e.target.value) })}
              className="w-full rounded-lg border border-border bg-surface-inset px-2 py-1 text-xs text-content-primary outline-none focus:border-cyan-400"
            >
              <option value={1} className="bg-surface-elevated text-content-primary">1px Normal</option>
              <option value={2} className="bg-surface-elevated text-content-primary">2px Medium</option>
              <option value={3} className="bg-surface-elevated text-content-primary">3px Bold</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] text-content-tertiary">Border Radius</label>
            <select
              value={style.borderRadius || 12}
              onChange={(e) => handleStyleChange({ borderRadius: Number(e.target.value) })}
              className="w-full rounded-lg border border-border bg-surface-inset px-2 py-1 text-xs text-content-primary outline-none focus:border-cyan-400"
            >
              <option value={4} className="bg-surface-elevated text-content-primary">Small (4px)</option>
              <option value={12} className="bg-surface-elevated text-content-primary">Rounded (12px)</option>
              <option value={20} className="bg-surface-elevated text-content-primary">Pill (20px)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notes / Documentation */}
      <div className="border-t border-border pt-3">
        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
          Architectural Notes / Rationale
        </label>
        <textarea
          rows={3}
          value={data.notes || ''}
          onChange={(e) => handleTextChange('notes', e.target.value)}
          placeholder="Document scaling considerations, SLA guarantees, or cluster configs..."
          className="w-full resize-none rounded-lg border border-border bg-surface-inset p-2 text-xs text-content-primary placeholder:text-content-muted outline-none transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
        />
      </div>
    </div>
  );
}
