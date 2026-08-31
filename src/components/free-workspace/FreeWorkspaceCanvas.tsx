import { useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  type OnSelectionChangeParams,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { useFreeWorkspaceStore } from '@/store/freeWorkspaceStore';
import { useToastStore } from '@/store/toastStore';
import { FreeCustomNode } from './FreeCustomNode';
import { FreeContainerNode } from './FreeContainerNode';
import { FreeAnnotationNode } from './FreeAnnotationNode';
import { FreeCustomEdge } from './FreeCustomEdge';
import { ContextToolbar } from './ContextToolbar';
import { ConnectionBlockedModal } from './ConnectionBlockedModal';
import { ValidationPanel } from './ValidationPanel';
import type { ComponentCatalogItem } from '@/types/freeWorkspace';

const nodeTypes = {
  freeCustom: FreeCustomNode,
  freeContainer: FreeContainerNode,
  freeAnnotation: FreeAnnotationNode,
};

const edgeTypes = {
  freeCustom: FreeCustomEdge,
};

export function FreeWorkspaceCanvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();
  const addToast = useToastStore((s) => s.addToast);

  const doc = useFreeWorkspaceStore((s) => s.doc);
  const onNodesChange = useFreeWorkspaceStore((s) => s.onNodesChange);
  const onEdgesChange = useFreeWorkspaceStore((s) => s.onEdgesChange);
  const addNode = useFreeWorkspaceStore((s) => s.addNode);
  const onConnect = useFreeWorkspaceStore((s) => s.onConnect);
  const setSelectedNodes = useFreeWorkspaceStore((s) => s.setSelectedNodes);
  const setSelectedEdges = useFreeWorkspaceStore((s) => s.setSelectedEdges);
  const clearSelection = useFreeWorkspaceStore((s) => s.clearSelection);

  // Logical Validation
  const pendingBlockedConnection = useFreeWorkspaceStore((s) => s.pendingBlockedConnection);
  const setPendingBlockedConnection = useFreeWorkspaceStore((s) => s.setPendingBlockedConnection);
  const isValidationPanelOpen = useFreeWorkspaceStore((s) => s.isValidationPanelOpen);
  const setValidationPanelOpen = useFreeWorkspaceStore((s) => s.setValidationPanelOpen);
  const applyQuickFix = useFreeWorkspaceStore((s) => s.applyQuickFix);
  const overrideBlockedConnection = useFreeWorkspaceStore((s) => s.overrideBlockedConnection);

  const undo = useFreeWorkspaceStore((s) => s.undo);
  const redo = useFreeWorkspaceStore((s) => s.redo);
  const copySelected = useFreeWorkspaceStore((s) => s.copySelected);
  const paste = useFreeWorkspaceStore((s) => s.paste);
  const duplicateSelected = useFreeWorkspaceStore((s) => s.duplicateSelected);
  const deleteSelected = useFreeWorkspaceStore((s) => s.deleteSelected);
  const groupNodes = useFreeWorkspaceStore((s) => s.groupNodes);

  const showGrid = useFreeWorkspaceStore((s) => s.showGrid);
  const setShowGrid = useFreeWorkspaceStore((s) => s.setShowGrid);
  const gridSnap = useFreeWorkspaceStore((s) => s.gridSnap);

  // Handle Drag & Drop from ComponentLibrary
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const rawData = event.dataTransfer.getData('application/free-workspace-item');
      if (!rawData) return;

      try {
        const item: ComponentCatalogItem = JSON.parse(rawData);
        const position = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        const isContainer = item.category === 'container' || item.shapeType === 'container';
        const isAnnotation = item.category === 'annotation' || item.shapeType === 'annotation';

        addNode({
          position,
          data: {
            id: '',
            name: item.name,
            subtitle: item.subtitle,
            category: item.category,
            technology: item.technology,
            cloudProvider: item.cloudProvider,
            shapeType: item.shapeType,
            containerType: item.containerType,
            icon: item.defaultIcon,
            width: isContainer ? 380 : undefined,
            height: isContainer ? 240 : undefined,
          },
        });
        addToast('success', `Added ${item.name}`);
      } catch (err) {
        console.error('Failed to parse dropped item:', err);
      }
    },
    [screenToFlowPosition, addNode, addToast]
  );

  // Selection change handler
  const onSelectionChange = useCallback(
    (params: OnSelectionChangeParams) => {
      setSelectedNodes(params.nodes.map((n) => n.id));
      setSelectedEdges(params.edges.map((e) => e.id));
    },
    [setSelectedNodes, setSelectedEdges]
  );

  // Keyboard shortcuts listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid capturing events inside textareas / inputs / selects / contentEditables
      const target = e.target as HTMLElement;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target.isContentEditable
      ) {
        return;
      }

      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      // Undo: ctrl+z (without shift)
      if (isCtrlOrCmd && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (undo()) addToast('info', 'Undo (ctrl+z)');
        return;
      }

      // Redo: ctrl+y or ctrl+shift+z
      if ((isCtrlOrCmd && key === 'y') || (isCtrlOrCmd && key === 'z' && e.shiftKey)) {
        e.preventDefault();
        if (redo()) addToast('info', 'Redo (ctrl+y)');
        return;
      }

      // Duplicate: ctrl+d
      if (isCtrlOrCmd && key === 'd') {
        e.preventDefault();
        duplicateSelected();
        addToast('info', 'Duplicated selection');
        return;
      }

      // Copy: ctrl+c
      if (isCtrlOrCmd && key === 'c') {
        copySelected();
        return;
      }

      // Paste: ctrl+v
      if (isCtrlOrCmd && key === 'v') {
        e.preventDefault();
        paste();
        addToast('info', 'Pasted from clipboard');
        return;
      }

      // Group: ctrl+g
      if (isCtrlOrCmd && key === 'g') {
        e.preventDefault();
        const selectedIds = useFreeWorkspaceStore.getState().selectedNodeIds;
        if (selectedIds.length >= 2) {
          groupNodes(selectedIds);
          addToast('success', 'Grouped components');
        }
        return;
      }

      // Delete: Delete or Backspace
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelected();
        return;
      }

      // Fit View: f or F
      if (key === 'f' && !isCtrlOrCmd) {
        fitView({ padding: 0.2, duration: 400 });
        return;
      }

      // Toggle Grid: g or G
      if (key === 'g' && !isCtrlOrCmd) {
        setShowGrid(!useFreeWorkspaceStore.getState().showGrid);
        return;
      }

      // Clear Selection: Escape
      if (e.key === 'Escape') {
        clearSelection();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, duplicateSelected, copySelected, paste, deleteSelected, groupNodes, fitView, clearSelection, setShowGrid, addToast]);

  return (
    <div ref={reactFlowWrapper} className="relative h-full w-full bg-surface overflow-hidden">
      <ReactFlow
        nodes={doc.nodes}
        edges={doc.edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onSelectionChange={onSelectionChange}
        snapToGrid={gridSnap}
        snapGrid={[16, 16]}
        fitView
        attributionPosition="bottom-left"
        className="touch-none select-none bg-surface"
        minZoom={0.1}
        maxZoom={3.0}
        defaultViewport={{ x: 0, y: 0, zoom: 0.85 }}
      >
        {showGrid && (
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.5}
            color="rgba(148, 163, 184, 0.2)"
          />
        )}

        <Controls
          showInteractive={false}
          className="!border !border-border !bg-surface-elevated/90 !shadow-xl !rounded-xl overflow-hidden backdrop-blur-md"
        />

        <MiniMap
          nodeColor="#06b6d4"
          maskColor="rgba(10, 13, 20, 0.85)"
          className="!border !border-border !bg-surface-elevated/90 !rounded-xl !shadow-xl overflow-hidden backdrop-blur-md"
        />
      </ReactFlow>

      {/* Floating Smart Context Toolbar */}
      <ContextToolbar />

      {/* Logical Connection Blocked Modal */}
      {pendingBlockedConnection && (
        <ConnectionBlockedModal
          validation={pendingBlockedConnection.validation}
          sourceName={
            doc.nodes.find((n) => n.id === pendingBlockedConnection.connection.source)?.data.name ||
            pendingBlockedConnection.connection.source ||
            'Source'
          }
          targetName={
            doc.nodes.find((n) => n.id === pendingBlockedConnection.connection.target)?.data.name ||
            pendingBlockedConnection.connection.target ||
            'Target'
          }
          onApplyQuickFix={() => {
            if (pendingBlockedConnection.validation.quick_fix) {
              applyQuickFix(
                pendingBlockedConnection.validation.quick_fix,
                pendingBlockedConnection.connection.source || undefined,
                pendingBlockedConnection.connection.target || undefined
              );
            }
          }}
          onOverride={() => overrideBlockedConnection()}
          onClose={() => setPendingBlockedConnection(null)}
        />
      )}

      {/* Slide-out Logical Validation Panel */}
      {isValidationPanelOpen && (
        <div className="absolute right-0 top-0 bottom-0 z-40">
          <ValidationPanel onClose={() => setValidationPanelOpen(false)} />
        </div>
      )}
    </div>
  );
}
