import { useCallback, useMemo, useRef, useEffect, useState } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  type EdgeTypes,
  type OnNodesChange,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Maximize,
  Minimize,
  Focus,
  RotateCcw,
  Download,
  Undo2,
  Redo2,
  FileImage,
  FileText,
  FileCode,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useArchitectureStore } from '@/store/architectureStore';
import { useToastStore } from '@/store/toastStore';
import { ArchitectureNodeView, type ArchitectureNodeData } from './ArchitectureNodeView';
import { ArchitectureEdge } from './ArchitectureEdge';
import { computeLayout, getEdgeStyle } from '@/utils/graph';
import { exportPNG, exportPDF, exportSVG, downloadMermaid, exportJSON } from '@/utils/export';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import type { ArchitectureGraph, ArchitectureNode, ArchitectureEdge as ArchEdge, ArchitectureDiff } from '@/types/architecture';

const nodeTypes: NodeTypes = {
  architecture: ArchitectureNodeView,
};

const edgeTypes: EdgeTypes = {
  architecture: ArchitectureEdge,
};

interface ArchitectureCanvasProps {
  onExport?: () => void;
}

function ArchitectureCanvasInner({ onExport }: ArchitectureCanvasProps) {
  const {
    graph,
    selectedNodeId,
    setSelectedNode,
    diff,
    past,
    future,
    undo,
    redo,
    deleteNode,
  } = useArchitectureStore();

  const addToast = useToastStore((s) => s.addToast);
  const flowRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { nodes, edges, onNodesChange, onEdgesChange, onSelectionChange, resetLayout } = useFlowGraph(
    graph,
    selectedNodeId,
    setSelectedNode,
    diff,
  );

  // Keyboard Shortcuts: Undo (Ctrl+Z), Redo (Ctrl+Y / Ctrl+Shift+Z), Delete Component (Delete / Backspace)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if typing in an input or textarea
      const target = e.target as HTMLElement;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target.isContentEditable
      ) {
        return;
      }

      // Undo: ctrl+z / cmd+z (without shift)
      const isZ = e.key.toLowerCase() === 'z' || e.code === 'KeyZ';
      const isY = e.key.toLowerCase() === 'y' || e.code === 'KeyY';

      if ((e.ctrlKey || e.metaKey) && isZ && !e.shiftKey) {
        e.preventDefault();
        const res = undo();
        if (res.success) {
          addToast('info', res.description ? `Undid: ${res.description}` : 'Restored previous architecture state (ctrl+z)');
        }
        return;
      }

      // Redo: ctrl+y / cmd+y OR ctrl+shift+z / cmd+shift+z
      if (
        ((e.ctrlKey || e.metaKey) && isY) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && isZ)
      ) {
        e.preventDefault();
        const res = redo();
        if (res.success) {
          addToast('info', res.description ? `Redid: ${res.description}` : 'Re-applied architecture changes (ctrl+y)');
        }
        return;
      }

      // Delete selected component with Backspace or Delete
      if ((e.key === 'Backspace' || e.key === 'Delete') && selectedNodeId) {
        e.preventDefault();
        const res = deleteNode(selectedNodeId);
        if (res.success) {
          addToast('warning', `Removed ${res.deletedName || selectedNodeId} (Press ctrl+z to undo)`);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, deleteNode, selectedNodeId, addToast]);

  const handleFitView = useCallback(() => {
    const fitView = (flowRef.current as unknown as { fitView?: () => void })?.fitView;
    if (fitView) fitView();
  }, []);

  const handleResetLayout = useCallback(() => {
    resetLayout();
    handleFitView();
  }, [resetLayout, handleFitView]);

  const handleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  const handleExport = useCallback(async (format: 'png' | 'pdf' | 'svg' | 'mermaid' | 'json') => {
    if (!graph || !flowRef.current) return;
    setShowExportMenu(false);
    setIsExporting(true);

    try {
      switch (format) {
        case 'png':
          addToast('info', 'Exporting high-resolution PNG image...');
          await exportPNG(flowRef.current, 'architecture-diagram.png');
          addToast('success', 'PNG exported successfully!');
          break;
        case 'pdf':
          addToast('info', 'Generating Architecture PDF Document...');
          await exportPDF(flowRef.current, 'architecture-blueprint.pdf');
          addToast('success', 'PDF exported successfully!');
          break;
        case 'svg':
          await exportSVG(flowRef.current, 'architecture-vector.svg');
          addToast('success', 'SVG exported successfully!');
          break;
        case 'mermaid':
          downloadMermaid(graph);
          addToast('success', 'Mermaid diagram exported successfully!');
          break;
        case 'json':
          exportJSON(graph);
          addToast('success', 'JSON graph exported successfully!');
          break;
      }
      onExport?.();
    } catch (err) {
      console.error('Export error:', err);
      addToast('error', 'Failed to export architecture.');
    } finally {
      setIsExporting(false);
    }
  }, [graph, onExport, addToast]);

  if (!graph) return null;

  return (
    <div
      className={cn(
        'relative h-full w-full overflow-hidden rounded-xl border border-border bg-surface',
        isFullscreen && 'fixed inset-0 z-50 rounded-none border-0',
      )}
    >
      <ReactFlow
        ref={flowRef as unknown as React.Ref<HTMLDivElement>}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onSelectionChange={onSelectionChange}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1.2 }}
        minZoom={0.2}
        maxZoom={2.5}
        proOptions={{ hideAttribution: true }}
        className="bg-surface"
      >
        <Background variant={BackgroundVariant.Dots} gap={32} size={1} color="rgb(var(--border))" />
        <Controls position="bottom-left" showInteractive={false} />
        <MiniMap
          position="bottom-right"
          nodeColor={(node) => {
            const data = node.data as ArchitectureNodeData;
            if (data?.isAdded) return 'rgb(var(--success))';
            if (data?.isRemoved) return 'rgb(var(--error))';
            if (data?.isChanged) return 'rgb(var(--warning))';
            return 'rgb(var(--border-strong))';
          }}
          className="!bg-surface-elevated"
        />
      </ReactFlow>

      {/* Top Toolbar: Undo/Redo, Fit View, Reset, Fullscreen */}
      <div className="absolute left-3 top-3 z-10 flex items-center gap-1 bg-surface-elevated/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-lg">
        <CanvasButton
          icon={Undo2}
          label="Undo (ctrl+z)"
          onClick={() => {
            const res = undo();
            if (res.success) {
              addToast('info', res.description ? `Undid: ${res.description}` : 'Restored previous state');
            }
          }}
          disabled={past.length === 0}
        />
        <CanvasButton
          icon={Redo2}
          label="Redo (ctrl+y)"
          onClick={() => {
            const res = redo();
            if (res.success) {
              addToast('info', res.description ? `Redid: ${res.description}` : 'Re-applied state');
            }
          }}
          disabled={future.length === 0}
        />
        <div className="h-4 w-px bg-border/80 mx-1" />
        <CanvasButton icon={Focus} label="Fit View" onClick={handleFitView} />
        <CanvasButton icon={RotateCcw} label="Reset Layout" onClick={handleResetLayout} />
        <CanvasButton
          icon={isFullscreen ? Minimize : Maximize}
          label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          onClick={handleFullscreen}
        />
      </div>

      {/* Export Menu */}
      <div className="absolute right-3 top-3 z-10">
        <div className="relative">
          <Button
            size="sm"
            variant="secondary"
            disabled={isExporting}
            onClick={() => setShowExportMenu((v) => !v)}
            className="flex items-center gap-1.5 shadow-md bg-surface-elevated/90 backdrop-blur-md border-border"
          >
            {isExporting ? <Loader2 size={14} className="animate-spin text-accent-500" /> : <Download size={14} />}
            <span>Export</span>
          </Button>

          <AnimatePresence>
            {showExportMenu && (
              <motion.div
                initial={{ opacity: 0, y: -5, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -5, scale: 0.95 }}
                className="absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-border bg-surface-overlay p-1.5 shadow-2xl backdrop-blur-xl z-20"
              >
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-content-muted border-b border-border/50 mb-1">
                  Export Architecture
                </div>

                <button
                  onClick={() => handleExport('png')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-content-secondary hover:bg-surface-inset hover:text-content-primary transition-colors text-left"
                >
                  <FileImage size={15} className="text-accent-500" />
                  <div className="flex flex-col">
                    <span className="font-semibold text-content-primary">PNG Image</span>
                    <span className="text-[10px] text-content-muted">High-res canvas raster</span>
                  </div>
                </button>

                <button
                  onClick={() => handleExport('pdf')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-content-secondary hover:bg-surface-inset hover:text-content-primary transition-colors text-left"
                >
                  <FileText size={15} className="text-emerald-400" />
                  <div className="flex flex-col">
                    <span className="font-semibold text-content-primary">PDF Document</span>
                    <span className="text-[10px] text-content-muted">Landscape blueprint</span>
                  </div>
                </button>

                <button
                  onClick={() => handleExport('svg')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-content-secondary hover:bg-surface-inset hover:text-content-primary transition-colors text-left"
                >
                  <FileCode size={15} className="text-amber-400" />
                  <div className="flex flex-col">
                    <span className="font-semibold text-content-primary">SVG Vector</span>
                    <span className="text-[10px] text-content-muted">Scalable vector graphics</span>
                  </div>
                </button>

                <button
                  onClick={() => handleExport('mermaid')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-content-secondary hover:bg-surface-inset hover:text-content-primary transition-colors text-left"
                >
                  <Sparkles size={15} className="text-purple-400" />
                  <div className="flex flex-col">
                    <span className="font-semibold text-content-primary">Mermaid DSL</span>
                    <span className="text-[10px] text-content-muted">Markdown diagram code</span>
                  </div>
                </button>

                <button
                  onClick={() => handleExport('json')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-content-secondary hover:bg-surface-inset hover:text-content-primary transition-colors text-left"
                >
                  <FileCode size={15} className="text-cyan-400" />
                  <div className="flex flex-col">
                    <span className="font-semibold text-content-primary">JSON Specification</span>
                    <span className="text-[10px] text-content-muted">Full raw graph state</span>
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function CanvasButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
}: {
  icon: typeof Maximize;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-lg text-content-secondary transition-all',
        disabled
          ? 'opacity-35 cursor-not-allowed text-content-muted'
          : 'hover:bg-surface hover:text-content-primary hover:scale-105 active:scale-95 text-content-secondary',
      )}
    >
      <Icon size={14} />
    </button>
  );
}

function useFlowGraph(
  graph: ArchitectureGraph | null,
  selectedNodeId: string | null,
  setSelectedNode: (id: string | null) => void,
  diff: ArchitectureDiff | null,
) {
  const positionsRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const lastGraphIdRef = useRef<string>('');

  const [nodes, setNodes, onNodesChange] = useNodesState<ArchitectureNodeData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const graphSignature = useMemo(() => {
    if (!graph) return '';
    return graph.nodes.map((n: ArchitectureNode) => n.id).sort().join('|') + '::' + graph.edges.map((e: ArchEdge) => e.id).sort().join('|');
  }, [graph]);

  const buildNodes = useCallback((forceFreshLayout = false) => {
    if (!graph) {
      setNodes([]);
      setEdges([]);
      return;
    }

    let defaultPositions = new Map<string, { x: number; y: number }>();
    if (forceFreshLayout || positionsRef.current.size === 0) {
      defaultPositions = computeLayout(graph);
      if (forceFreshLayout) {
        positionsRef.current = new Map(defaultPositions);
      }
    }

    const newNodes: Node<ArchitectureNodeData>[] = graph.nodes.map((node: ArchitectureNode) => {
      const savedPos = positionsRef.current.get(node.id);
      const pos = savedPos ?? defaultPositions.get(node.id) ?? { x: 0, y: 0 };
      if (!savedPos) {
        positionsRef.current.set(node.id, pos);
      }

      const isAdded = diff?.added.includes(node.name) ?? false;
      const isRemoved = diff?.removed.includes(node.name) ?? false;
      const isChanged = diff?.changed.includes(node.name) ?? false;

      return {
        id: node.id,
        type: 'architecture',
        position: pos,
        data: {
          node,
          isSelected: selectedNodeId === node.id,
          isHighlighted: false,
          isChanged,
          isAdded,
          isRemoved,
        },
      };
    });

    const newEdges: Edge[] = graph.edges.map((edge: ArchEdge) => {
      const style = getEdgeStyle(edge.type);
      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: 'architecture',
        animated: style.animated,
        data: { type: edge.type, label: edge.label },
        style: { stroke: style.stroke, strokeWidth: 1.5 },
      };
    });

    setNodes(newNodes);
    setEdges(newEdges);
  }, [graph, diff, selectedNodeId, setNodes, setEdges]);

  useEffect(() => {
    if (!graph) return;
    const isNewGraph = graphSignature !== lastGraphIdRef.current;
    if (isNewGraph) {
      lastGraphIdRef.current = graphSignature;
      const layoutPositions = computeLayout(graph);
      positionsRef.current = new Map(layoutPositions);
      buildNodes(false);
    }
  }, [graphSignature, graph, buildNodes]);

  useEffect(() => {
    setNodes((prevNodes) =>
      prevNodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          isSelected: n.id === selectedNodeId,
        },
      }))
    );
  }, [selectedNodeId, setNodes]);

  const handleNodesChange: OnNodesChange = useCallback(
    (changes) => {
      onNodesChange(changes);
      changes.forEach((change) => {
        if (change.type === 'position' && change.position && change.id) {
          positionsRef.current.set(change.id, change.position);
        }
      });
    },
    [onNodesChange]
  );

  const resetLayout = useCallback(() => {
    buildNodes(true);
  }, [buildNodes]);

  const onSelectionChange = useCallback(
    ({ nodes: selectedNodes }: { nodes: Node[] }) => {
      if (selectedNodes.length > 0) {
        setSelectedNode(selectedNodes[0].id);
      } else {
        setSelectedNode(null);
      }
    },
    [setSelectedNode],
  );

  return {
    nodes,
    edges,
    onNodesChange: handleNodesChange,
    onEdgesChange,
    onSelectionChange,
    resetLayout,
  };
}

export function ArchitectureCanvas(props: ArchitectureCanvasProps) {
  return (
    <ReactFlowProvider>
      <ArchitectureCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
