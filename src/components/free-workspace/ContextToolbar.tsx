import {
  Copy,
  Trash2,
  Lock,
  Unlock,
  Layers,
  ArrowUp,
  ArrowDown,
  FolderPlus,
  Palette,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';

export function ContextToolbar() {
  const selectedNodeIds = useFreeWorkspaceStore((s) => s.selectedNodeIds);
  const selectedEdgeIds = useFreeWorkspaceStore((s) => s.selectedEdgeIds);
  const deleteSelected = useFreeWorkspaceStore((s) => s.deleteSelected);
  const duplicateSelected = useFreeWorkspaceStore((s) => s.duplicateSelected);
  const lockNode = useFreeWorkspaceStore((s) => s.lockNode);
  const setNodeZIndex = useFreeWorkspaceStore((s) => s.setNodeZIndex);
  const groupNodes = useFreeWorkspaceStore((s) => s.groupNodes);
  const doc = useFreeWorkspaceStore((s) => s.doc);

  if (selectedNodeIds.length === 0 && selectedEdgeIds.length === 0) return null;

  const firstNode = selectedNodeIds.length > 0 ? doc.nodes.find((n) => n.id === selectedNodeIds[0]) : null;
  const isLocked = !!firstNode?.data.isLocked;

  return (
    <div className="absolute bottom-6 left-1/2 z-40 -translate-x-1/2 flex items-center gap-1 rounded-2xl border border-border bg-surface-elevated/95 p-1.5 shadow-2xl backdrop-blur-xl ring-1 ring-white/10">
      <span className="px-2 text-[11px] font-semibold text-content-tertiary">
        {selectedNodeIds.length > 0
          ? `${selectedNodeIds.length} node${selectedNodeIds.length > 1 ? 's' : ''}`
          : `${selectedEdgeIds.length} edge${selectedEdgeIds.length > 1 ? 's' : ''}`}
      </span>

      <div className="h-4 w-px bg-border mx-1" />

      {/* Duplicate */}
      <button
        onClick={duplicateSelected}
        title="Duplicate (ctrl+d)"
        className="rounded-lg p-2 text-content-secondary hover:bg-white/10 hover:text-content-primary"
      >
        <Copy size={14} />
      </button>

      {/* Group (if 2+ nodes selected) */}
      {selectedNodeIds.length >= 2 && (
        <button
          onClick={() => groupNodes(selectedNodeIds)}
          title="Group into Container (ctrl+g)"
          className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-content-secondary hover:bg-white/10 hover:text-content-primary"
        >
          <FolderPlus size={14} className="text-cyan-400" />
          <span>Group</span>
        </button>
      )}

      {/* Lock / Unlock */}
      {selectedNodeIds.length === 1 && (
        <button
          onClick={() => lockNode(selectedNodeIds[0])}
          title={isLocked ? 'Unlock' : 'Lock'}
          className="rounded-lg p-2 text-content-secondary hover:bg-white/10 hover:text-content-primary"
        >
          {isLocked ? <Lock size={14} className="text-amber-400" /> : <Unlock size={14} />}
        </button>
      )}

      {/* Z-Index */}
      {selectedNodeIds.length === 1 && (
        <>
          <button
            onClick={() => setNodeZIndex(selectedNodeIds[0], 'forward')}
            title="Bring Forward"
            className="rounded-lg p-2 text-content-secondary hover:bg-white/10 hover:text-content-primary"
          >
            <ArrowUp size={14} />
          </button>
          <button
            onClick={() => setNodeZIndex(selectedNodeIds[0], 'backward')}
            title="Send Backward"
            className="rounded-lg p-2 text-content-secondary hover:bg-white/10 hover:text-content-primary"
          >
            <ArrowDown size={14} />
          </button>
        </>
      )}

      <div className="h-4 w-px bg-border mx-1" />

      {/* Delete */}
      <button
        onClick={deleteSelected}
        title="Delete (Delete / ctrl+z)"
        className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/20"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
