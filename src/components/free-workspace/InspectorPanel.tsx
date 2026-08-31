import { useState } from 'react';
import {
  SlidersHorizontal,
  Layers,
  Info,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyStart,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  FolderPlus,
  Copy,
  Trash2,
  Lock,
  Unlock,
  Palette,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { useToastStore } from '@/store/toastStore';
import { NodeInspector } from './NodeInspector';
import { EdgeInspector } from './EdgeInspector';
import { LayersPanel } from './LayersPanel';
import { cn } from '@/utils/cn';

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

export function InspectorPanel() {
  const [activeTab, setActiveTab] = useState<'inspector' | 'layers'>('inspector');

  const doc = useFreeWorkspaceStore((s) => s.doc);
  const selectedNodeIds = useFreeWorkspaceStore((s) => s.selectedNodeIds);
  const selectedEdgeIds = useFreeWorkspaceStore((s) => s.selectedEdgeIds);

  const selectedNode = selectedNodeIds.length === 1 ? doc.nodes.find((n) => n.id === selectedNodeIds[0]) : null;
  const selectedEdge = selectedEdgeIds.length === 1 ? doc.edges.find((e) => e.id === selectedEdgeIds[0]) : null;

  return (
    <div className="flex h-full w-80 flex-col border-l border-border bg-surface-elevated/80 backdrop-blur-md">
      {/* Tab Header */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('inspector')}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all border-b-2',
            activeTab === 'inspector'
              ? 'border-cyan-400 text-cyan-300 bg-white/5'
              : 'border-transparent text-content-tertiary hover:text-content-secondary'
          )}
        >
          <SlidersHorizontal size={13} />
          <span>Properties</span>
        </button>
        <button
          onClick={() => setActiveTab('layers')}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all border-b-2',
            activeTab === 'layers'
              ? 'border-cyan-400 text-cyan-300 bg-white/5'
              : 'border-transparent text-content-tertiary hover:text-content-secondary'
          )}
        >
          <Layers size={13} />
          <span>Layers ({doc.nodes.length})</span>
        </button>
      </div>

      {/* Body Area */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'layers' ? (
          <LayersPanel />
        ) : selectedNode ? (
          <NodeInspector node={selectedNode} />
        ) : selectedEdge ? (
          <EdgeInspector edge={selectedEdge} />
        ) : selectedNodeIds.length >= 2 ? (
          <MultiSelectInspector selectedIds={selectedNodeIds} />
        ) : (
          <div className="flex flex-col items-center justify-center p-8 text-center text-content-tertiary">
            <Info size={28} className="mb-2 text-cyan-500/40" />
            <p className="text-xs font-medium text-content-secondary">No Element Selected</p>
            <p className="mt-1 text-[11px] text-content-tertiary">
              Click any node or connector line on the canvas to inspect and customize its properties.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function MultiSelectInspector({ selectedIds }: { selectedIds: string[] }) {
  const alignSelected = useFreeWorkspaceStore((s) => s.alignSelected);
  const distributeSelected = useFreeWorkspaceStore((s) => s.distributeSelected);
  const groupNodes = useFreeWorkspaceStore((s) => s.groupNodes);
  const duplicateSelected = useFreeWorkspaceStore((s) => s.duplicateSelected);
  const deleteSelected = useFreeWorkspaceStore((s) => s.deleteSelected);
  const updateNodeData = useFreeWorkspaceStore((s) => s.updateNodeData);
  const addToast = useToastStore((s) => s.addToast);

  const handleBulkColor = (color: string) => {
    selectedIds.forEach((id) => {
      updateNodeData(id, {
        style: { background: color },
      });
    });
    addToast('info', `Updated style for ${selectedIds.length} elements`);
  };

  return (
    <div className="space-y-4 p-4 text-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <span className="font-bold text-content-primary">Multiple Selection</span>
          <p className="text-[10px] text-content-tertiary">{selectedIds.length} components selected</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={duplicateSelected}
            title="Duplicate Selection"
            className="rounded p-1.5 text-content-tertiary hover:bg-surface-elevated hover:text-content-primary"
          >
            <Copy size={13} />
          </button>
          <button
            onClick={deleteSelected}
            title="Delete Selection"
            className="rounded p-1.5 text-rose-400 hover:bg-rose-500/20"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Grouping */}
      <div className="rounded-xl border border-border bg-surface-inset p-3 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-content-tertiary">Group Action</div>
        <button
          onClick={() => {
            groupNodes(selectedIds);
            addToast('success', 'Grouped into boundary container');
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 transition-all"
        >
          <FolderPlus size={14} />
          <span>Group into Boundary Container</span>
        </button>
      </div>

      {/* Alignment Tools */}
      <div className="space-y-2 border-t border-border pt-3">
        <div className="text-[10px] font-bold uppercase tracking-wider text-content-tertiary">Alignment</div>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            onClick={() => alignSelected('left')}
            className="flex items-center justify-center gap-1 rounded-lg border border-border bg-surface-inset py-1.5 text-content-secondary hover:text-content-primary hover:border-cyan-500/40"
          >
            <AlignLeft size={13} />
            <span className="text-[11px]">Left</span>
          </button>
          <button
            onClick={() => alignSelected('center')}
            className="flex items-center justify-center gap-1 rounded-lg border border-border bg-surface-inset py-1.5 text-content-secondary hover:text-content-primary hover:border-cyan-500/40"
          >
            <AlignCenter size={13} />
            <span className="text-[11px]">Center</span>
          </button>
          <button
            onClick={() => alignSelected('right')}
            className="flex items-center justify-center gap-1 rounded-lg border border-border bg-surface-inset py-1.5 text-content-secondary hover:text-content-primary hover:border-cyan-500/40"
          >
            <AlignRight size={13} />
            <span className="text-[11px]">Right</span>
          </button>
          <button
            onClick={() => alignSelected('top')}
            className="flex items-center justify-center gap-1 rounded-lg border border-border bg-surface-inset py-1.5 text-content-secondary hover:text-content-primary hover:border-cyan-500/40"
          >
            <AlignVerticalJustifyStart size={13} />
            <span className="text-[11px]">Top</span>
          </button>
          <button
            onClick={() => distributeSelected('horizontal')}
            className="flex items-center justify-center gap-1 rounded-lg border border-border bg-surface-inset py-1.5 text-content-secondary hover:text-content-primary hover:border-cyan-500/40"
          >
            <AlignHorizontalDistributeCenter size={13} />
            <span className="text-[11px]">Dist. X</span>
          </button>
          <button
            onClick={() => distributeSelected('vertical')}
            className="flex items-center justify-center gap-1 rounded-lg border border-border bg-surface-inset py-1.5 text-content-secondary hover:text-content-primary hover:border-cyan-500/40"
          >
            <AlignVerticalDistributeCenter size={13} />
            <span className="text-[11px]">Dist. Y</span>
          </button>
        </div>
      </div>

      {/* Bulk Color Styling */}
      <div className="space-y-2 border-t border-border pt-3">
        <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-content-tertiary">
          <Palette size={12} />
          <span>Apply Theme to All Selected</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => handleBulkColor(c)}
              className="h-6 w-6 rounded-md border border-white/20 transition-transform hover:scale-110 shadow-sm"
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
