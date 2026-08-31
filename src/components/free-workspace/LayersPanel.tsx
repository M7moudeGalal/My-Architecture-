import {
  Layers,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Box,
  Cloud,
  StickyNote,
} from 'lucide-react';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { cn } from '@/utils/cn';

export function LayersPanel() {
  const doc = useFreeWorkspaceStore((s) => s.doc);
  const selectedNodeIds = useFreeWorkspaceStore((s) => s.selectedNodeIds);
  const setSelectedNodes = useFreeWorkspaceStore((s) => s.setSelectedNodes);
  const lockNode = useFreeWorkspaceStore((s) => s.lockNode);
  const setNodeZIndex = useFreeWorkspaceStore((s) => s.setNodeZIndex);

  // Reverse list so top layers appear on top
  const reversedNodes = [...doc.nodes].reverse();

  return (
    <div className="space-y-3 p-3.5 text-xs">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-1.5 font-semibold text-content-primary">
          <Layers size={14} className="text-cyan-400" />
          <span>Canvas Layers</span>
        </div>
        <span className="text-[10px] text-content-tertiary">{doc.nodes.length} elements</span>
      </div>

      <div className="space-y-1 max-h-[calc(100vh-280px)] overflow-y-auto">
        {reversedNodes.map((n) => {
          const isSelected = selectedNodeIds.includes(n.id);
          const isLocked = !!n.data.isLocked;
          const isContainer = n.data.category === 'container';
          const isAnnotation = n.data.category === 'annotation';

          const IconComp = isContainer ? Cloud : isAnnotation ? StickyNote : Box;

          return (
            <div
              key={n.id}
              onClick={() => setSelectedNodes([n.id])}
              className={cn(
                'group flex items-center justify-between rounded-lg border px-2.5 py-1.5 transition-all cursor-pointer',
                isSelected
                  ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200'
                  : 'border-border/50 bg-surface-card/60 text-content-secondary hover:border-slate-600'
              )}
            >
              <div className="flex items-center gap-2 min-w-0">
                <IconComp size={13} className="text-cyan-400 shrink-0" />
                <span className="truncate text-xs font-medium">{n.data.name}</span>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {/* Z-Index Controls */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setNodeZIndex(n.id, 'forward');
                  }}
                  title="Bring Forward"
                  className="rounded p-1 text-content-tertiary hover:bg-white/10 hover:text-content-primary"
                >
                  <ArrowUp size={11} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setNodeZIndex(n.id, 'backward');
                  }}
                  title="Send Backward"
                  className="rounded p-1 text-content-tertiary hover:bg-white/10 hover:text-content-primary"
                >
                  <ArrowDown size={11} />
                </button>
                {/* Lock Control */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    lockNode(n.id);
                  }}
                  title={isLocked ? 'Unlock' : 'Lock'}
                  className="rounded p-1 text-content-tertiary hover:bg-white/10 hover:text-content-primary"
                >
                  {isLocked ? <Lock size={11} className="text-amber-400" /> : <Unlock size={11} />}
                </button>
              </div>
            </div>
          );
        })}

        {doc.nodes.length === 0 && (
          <div className="p-6 text-center text-xs text-content-tertiary">
            Canvas is empty. Drag components to begin.
          </div>
        )}
      </div>
    </div>
  );
}
