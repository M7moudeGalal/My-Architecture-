import { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { StickyNote, Pin, Edit3, Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { FreeNodeData } from '@/types/freeWorkspace';
import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';

function FreeAnnotationNodeComponent({ id, data, selected }: NodeProps<FreeNodeData>) {
  const updateNodeData = useFreeWorkspaceStore((s) => s.updateNodeData);
  const [isEditing, setIsEditing] = useState(false);
  const [noteContent, setNoteContent] = useState(data.notes || data.name || 'Double click to add note...');

  const handleSave = () => {
    setIsEditing(false);
    updateNodeData(id, { name: noteContent, notes: noteContent });
  };

  const customStyle = data.style || {};
  const bg = customStyle.background || 'rgba(245, 158, 11, 0.12)';
  const borderColor = customStyle.borderColor || (selected ? '#f59e0b' : 'rgba(245, 158, 11, 0.45)');

  return (
    <div
      onDoubleClick={() => setIsEditing(true)}
      className={cn(
        'group relative min-h-[120px] min-w-[180px] max-w-[280px] rounded-xl border p-3 shadow-lg backdrop-blur-md transition-all duration-150',
        selected ? 'ring-2 ring-amber-400 shadow-amber-500/20' : 'hover:border-amber-400/60'
      )}
      style={{
        background: bg,
        borderColor: borderColor,
      }}
    >
      {/* 4 Multi-directional handles */}
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-amber-400 opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
      />
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-amber-400 opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-amber-400 opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-amber-400 opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
      />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-1.5 text-amber-300">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <StickyNote size={13} />
          <span>Note</span>
        </div>
        <div className="flex items-center gap-1">
          {isEditing ? (
            <button
              onClick={handleSave}
              className="rounded p-0.5 text-amber-200 hover:bg-amber-500/20"
              title="Save Note"
            >
              <Check size={13} />
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-amber-200 hover:bg-amber-500/20"
              title="Edit Note"
            >
              <Edit3 size={12} />
            </button>
          )}
          <Pin size={12} className="text-amber-400/60" />
        </div>
      </div>

      {/* Body */}
      <div className="mt-2 text-xs leading-relaxed text-amber-100">
        {isEditing ? (
          <textarea
            autoFocus
            rows={4}
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            onBlur={handleSave}
            className="w-full resize-none rounded-lg border border-amber-400/40 bg-black/60 p-2 text-xs text-amber-100 placeholder-amber-300/50 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
          />
        ) : (
          <p className="whitespace-pre-wrap">{data.notes || data.name || 'Double click to edit note...'}</p>
        )}
      </div>
    </div>
  );
}

export const FreeAnnotationNode = memo(FreeAnnotationNodeComponent);
