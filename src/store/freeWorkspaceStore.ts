import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  type Connection,
  type NodeChange,
  type EdgeChange,
  type XYPosition,
} from 'reactflow';
import type {
  FreeNode,
  FreeEdge,
  FreeNodeData,
  FreeEdgeData,
  FreeWorkspaceDoc,
  FreeWorkspaceTemplate,
} from '@/types/freeWorkspace';
import { STARTER_TEMPLATES } from '@/utils/freeWorkspaceTemplates';
import {
  validateLocalConnection,
  validateLocalGraph,
  type ValidationMode,
  type ConnectionValidationResult,
  type GraphValidationResult,
  type QuickFixAction,
} from '@/utils/logicalValidation';

const STORAGE_KEY = 'my_architecture_free_workspaces_v1';
const ACTIVE_ID_KEY = 'my_architecture_free_workspace_active_id';

interface HistorySnapshot {
  nodes: FreeNode[];
  edges: FreeEdge[];
  description?: string;
}

interface FreeWorkspaceState {
  // Workspaces Storage
  workspaces: FreeWorkspaceDoc[];
  activeWorkspaceId: string;
  doc: FreeWorkspaceDoc;

  // Selection & UI State
  selectedNodeIds: string[];
  selectedEdgeIds: string[];
  clipboardNodes: FreeNode[];
  clipboardEdges: FreeEdge[];
  gridSnap: boolean;
  showGrid: boolean;
  isCommandPaletteOpen: boolean;
  searchQuery: string;
  isGenoDrawerOpen: boolean;
  isTemplatesModalOpen: boolean;
  isExportModalOpen: boolean;
  isConvertModalOpen: boolean;

  // History Time-Travel
  past: HistorySnapshot[];
  future: HistorySnapshot[];

  // Workspace Actions
  createWorkspace: (name?: string) => string;
  switchWorkspace: (id: string) => void;
  renameWorkspace: (id: string, name: string) => void;
  deleteWorkspace: (id: string) => void;
  duplicateWorkspace: (id: string) => void;
  loadTemplate: (template: FreeWorkspaceTemplate) => void;
  importJSON: (jsonStr: string) => boolean;
  clearCanvas: () => void;

  // Selection Actions
  setSelectedNodes: (ids: string[]) => void;
  setSelectedEdges: (ids: string[]) => void;
  clearSelection: () => void;

  // Node Actions
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  addNode: (node: Partial<FreeNode>) => string;
  updateNodeData: (id: string, updates: Partial<FreeNodeData>) => void;
  setNodes: (nodes: FreeNode[]) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  copySelected: () => void;
  paste: () => void;
  lockNode: (id: string, isLocked?: boolean) => void;
  setNodeZIndex: (id: string, direction: 'front' | 'back' | 'forward' | 'backward') => void;
  groupNodes: (nodeIds: string[], title?: string) => void;
  ungroupNodes: (containerId: string) => void;

  // Alignment & Layout
  alignSelected: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  distributeSelected: (direction: 'horizontal' | 'vertical') => void;

  // Edge Actions
  onConnect: (connection: Connection) => void;
  updateEdgeData: (id: string, updates: Partial<FreeEdgeData>) => void;
  setEdges: (edges: FreeEdge[]) => void;
  deleteEdge: (id: string) => void;

  // Logical Architecture Validation
  validationMode: ValidationMode;
  validationResult: GraphValidationResult | null;
  pendingBlockedConnection: { connection: Connection; validation: ConnectionValidationResult } | null;
  isValidationPanelOpen: boolean;
  setValidationMode: (mode: ValidationMode) => void;
  setValidationPanelOpen: (open: boolean) => void;
  setPendingBlockedConnection: (data: { connection: Connection; validation: ConnectionValidationResult } | null) => void;
  validateCurrentGraph: () => GraphValidationResult;
  applyQuickFix: (quickFix: QuickFixAction, sourceId?: string, targetId?: string) => void;
  overrideBlockedConnection: () => void;

  // Undo / Redo
  undo: () => boolean;
  redo: () => boolean;
  pushHistorySnapshot: (description?: string) => void;

  // UI Modal & Setting Controls
  setGridSnap: (enabled: boolean) => void;
  setShowGrid: (enabled: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setGenoDrawerOpen: (open: boolean) => void;
  setTemplatesModalOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  setConvertModalOpen: (open: boolean) => void;
}

function loadInitialWorkspaces(): { workspaces: FreeWorkspaceDoc[]; activeId: string } {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const activeId = localStorage.getItem(ACTIVE_ID_KEY);
    if (saved) {
      const parsed: FreeWorkspaceDoc[] = JSON.parse(saved);
      if (parsed.length > 0) {
        const found = parsed.find((w) => w.id === activeId) ?? parsed[0];
        return { workspaces: parsed, activeId: found.id };
      }
    }
  } catch (err) {
    console.warn('Failed to load free workspaces from localStorage:', err);
  }

  // Default initial workspace
  const defaultTemplate = STARTER_TEMPLATES[1] ?? STARTER_TEMPLATES[0];
  const initialDoc: FreeWorkspaceDoc = {
    id: `ws-${Date.now()}`,
    name: 'Untitled Architecture',
    description: 'Manual free-form architecture workspace',
    nodes: defaultTemplate.nodes.map((n) => ({ ...n })),
    edges: defaultTemplate.edges.map((e) => ({ ...e })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
  };

  return { workspaces: [initialDoc], activeId: initialDoc.id };
}

function persistWorkspaces(workspaces: FreeWorkspaceDoc[], activeId: string) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
    localStorage.setItem(ACTIVE_ID_KEY, activeId);
  } catch (err) {
    console.warn('Failed to persist workspaces to localStorage:', err);
  }
}

const initial = loadInitialWorkspaces();
const activeDoc = initial.workspaces.find((w) => w.id === initial.activeId) ?? initial.workspaces[0];

export const useFreeWorkspaceStore = create<FreeWorkspaceState>((set, get) => ({
  workspaces: initial.workspaces,
  activeWorkspaceId: initial.activeId,
  doc: activeDoc,

  selectedNodeIds: [],
  selectedEdgeIds: [],
  clipboardNodes: [],
  clipboardEdges: [],
  gridSnap: true,
  showGrid: true,
  isCommandPaletteOpen: false,
  searchQuery: '',
  isGenoDrawerOpen: false,
  isTemplatesModalOpen: false,
  isExportModalOpen: false,
  isConvertModalOpen: false,

  // Logical Validation State
  validationMode: 'ON_CONNECT',
  validationResult: validateLocalGraph(activeDoc.nodes, activeDoc.edges),
  pendingBlockedConnection: null,
  isValidationPanelOpen: false,
  setValidationMode: (mode) => {
    set({ validationMode: mode });
    if (mode === 'FULL_ANALYSIS' || mode === 'ON_CONNECT') {
      get().validateCurrentGraph();
    }
  },
  setValidationPanelOpen: (open) => set({ isValidationPanelOpen: open }),
  setPendingBlockedConnection: (data) => set({ pendingBlockedConnection: data }),
  validateCurrentGraph: () => {
    const res = validateLocalGraph(get().doc.nodes, get().doc.edges);
    set({ validationResult: res });
    return res;
  },

  applyQuickFix: (quickFix, sourceId, targetId) => {
    const { doc, addNode, onConnect } = get();
    get().pushHistorySnapshot(`Quick Fix: ${quickFix.label}`);

    if (quickFix.action_type === 'INSERT_INTERMEDIARY') {
      const sNode = doc.nodes.find((n) => n.id === sourceId);
      const tNode = doc.nodes.find((n) => n.id === targetId);

      const posX = sNode && tNode ? (sNode.position.x + tNode.position.x) / 2 : 300;
      const posY = sNode && tNode ? (sNode.position.y + tNode.position.y) / 2 : 200;

      const intermediaryId = addNode({
        position: { x: posX, y: posY },
        data: {
          id: '',
          name: quickFix.intermediary_component === 'api-gateway' ? 'API Gateway' : 'Backend Application Service',
          subtitle: quickFix.intermediary_component === 'api-gateway' ? 'Ingress Gateway' : 'FastAPI / Node.js Service',
          category: (quickFix.intermediary_component === 'api-gateway' ? 'gateway' : 'service') as any,
          technology: quickFix.intermediary_component === 'api-gateway' ? 'AWS API Gateway' : 'FastAPI / Python',
          cloudProvider: sNode?.data.cloudProvider || 'generic',
        },
      });

      if (sourceId) {
        onConnect({ source: sourceId, target: intermediaryId, sourceHandle: 'right', targetHandle: 'left' });
      }
      if (targetId) {
        onConnect({ source: intermediaryId, target: targetId, sourceHandle: 'right', targetHandle: 'left' });
      }

      set({ pendingBlockedConnection: null });
      get().validateCurrentGraph();
    } else if (quickFix.action_type === 'CHANGE_PROTOCOL') {
      if (sourceId && targetId) {
        onConnect({ source: sourceId, target: targetId, sourceHandle: 'right', targetHandle: 'left' });
      }
      set({ pendingBlockedConnection: null });
      get().validateCurrentGraph();
    }
  },

  overrideBlockedConnection: () => {
    const { pendingBlockedConnection } = get();
    if (!pendingBlockedConnection) return;
    const { connection } = pendingBlockedConnection;
    get().pushHistorySnapshot('User Override Connection');

    const edgeId = `edge-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newEdge: FreeEdge = {
      id: edgeId,
      source: connection.source!,
      target: connection.target!,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
      type: 'freeCustom',
      data: {
        id: edgeId,
        protocol: 'Custom',
        label: 'USER OVERRIDE',
        styleType: 'bezier',
        animated: false,
        is_user_override: true,
      },
    };

    get().setEdges([...get().doc.edges, newEdge]);
    set({ pendingBlockedConnection: null });
    get().validateCurrentGraph();
  },

  past: [],
  future: [],

  pushHistorySnapshot: (description = 'Canvas Update') => {
    const { doc, past } = get();
    const newSnapshot: HistorySnapshot = {
      nodes: doc.nodes.map((n) => ({ ...n, data: { ...n.data } })),
      edges: doc.edges.map((e) => ({ ...e, data: { ...e.data } })),
      description,
    };
    set({
      past: [...past, newSnapshot].slice(-30),
      future: [],
    });
  },

  createWorkspace: (name = 'New Architecture') => {
    const newDoc: FreeWorkspaceDoc = {
      id: `ws-${Date.now()}`,
      name,
      nodes: [],
      edges: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
    };
    const updated = [newDoc, ...get().workspaces];
    persistWorkspaces(updated, newDoc.id);
    set({
      workspaces: updated,
      activeWorkspaceId: newDoc.id,
      doc: newDoc,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      past: [],
      future: [],
    });
    return newDoc.id;
  },

  switchWorkspace: (id: string) => {
    const target = get().workspaces.find((w) => w.id === id);
    if (!target) return;
    persistWorkspaces(get().workspaces, id);
    set({
      activeWorkspaceId: id,
      doc: target,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      past: [],
      future: [],
    });
  },

  renameWorkspace: (id: string, name: string) => {
    const updated = get().workspaces.map((w) =>
      w.id === id ? { ...w, name, updatedAt: new Date().toISOString() } : w
    );
    const active = updated.find((w) => w.id === get().activeWorkspaceId) ?? get().doc;
    persistWorkspaces(updated, get().activeWorkspaceId);
    set({ workspaces: updated, doc: active });
  },

  deleteWorkspace: (id: string) => {
    const currentList = get().workspaces;
    if (currentList.length <= 1) {
      // Don't delete last workspace, clear it instead
      get().clearCanvas();
      return;
    }
    const updated = currentList.filter((w) => w.id !== id);
    const nextActive = updated[0];
    persistWorkspaces(updated, nextActive.id);
    set({
      workspaces: updated,
      activeWorkspaceId: nextActive.id,
      doc: nextActive,
      past: [],
      future: [],
    });
  },

  duplicateWorkspace: (id: string) => {
    const target = get().workspaces.find((w) => w.id === id);
    if (!target) return;
    const duplicated: FreeWorkspaceDoc = {
      ...target,
      id: `ws-${Date.now()}`,
      name: `${target.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [duplicated, ...get().workspaces];
    persistWorkspaces(updated, duplicated.id);
    set({
      workspaces: updated,
      activeWorkspaceId: duplicated.id,
      doc: duplicated,
      past: [],
      future: [],
    });
  },

  loadTemplate: (template: FreeWorkspaceTemplate) => {
    get().pushHistorySnapshot(`Loaded ${template.name}`);
    const updatedDoc: FreeWorkspaceDoc = {
      ...get().doc,
      nodes: template.nodes.map((n) => ({ ...n })),
      edges: template.edges.map((e) => ({ ...e })),
      updatedAt: new Date().toISOString(),
    };
    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);
    set({ doc: updatedDoc, workspaces, isTemplatesModalOpen: false });
  },

  importJSON: (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || (!parsed.nodes && !parsed.edges)) return false;

      get().pushHistorySnapshot('Imported Workspace JSON');
      const nodes: FreeNode[] = Array.isArray(parsed.nodes) ? parsed.nodes : [];
      const edges: FreeEdge[] = Array.isArray(parsed.edges) ? parsed.edges : [];

      const updatedDoc: FreeWorkspaceDoc = {
        ...get().doc,
        name: parsed.name || get().doc.name,
        nodes,
        edges,
        updatedAt: new Date().toISOString(),
      };

      const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
      persistWorkspaces(workspaces, updatedDoc.id);
      set({ doc: updatedDoc, workspaces });
      return true;
    } catch (err) {
      console.warn('Import failed:', err);
      return false;
    }
  },

  clearCanvas: () => {
    get().pushHistorySnapshot('Cleared Canvas');
    const updatedDoc: FreeWorkspaceDoc = {
      ...get().doc,
      nodes: [],
      edges: [],
      updatedAt: new Date().toISOString(),
    };
    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);
    set({ doc: updatedDoc, workspaces, selectedNodeIds: [], selectedEdgeIds: [] });
  },

  setSelectedNodes: (ids: string[]) => set({ selectedNodeIds: ids }),
  setSelectedEdges: (ids: string[]) => set({ selectedEdgeIds: ids }),
  clearSelection: () => set({ selectedNodeIds: [], selectedEdgeIds: [] }),

  onNodesChange: (changes: NodeChange[]) => {
    const currentNodes = get().doc.nodes;
    const nextNodes = applyNodeChanges(changes, currentNodes) as FreeNode[];
    const updatedDoc: FreeWorkspaceDoc = { ...get().doc, nodes: nextNodes, updatedAt: new Date().toISOString() };
    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);
    set({ doc: updatedDoc, workspaces });
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    const currentEdges = get().doc.edges;
    const nextEdges = applyEdgeChanges(changes, currentEdges) as FreeEdge[];
    const updatedDoc: FreeWorkspaceDoc = { ...get().doc, edges: nextEdges, updatedAt: new Date().toISOString() };
    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);
    set({ doc: updatedDoc, workspaces });
  },

  setNodes: (nodes: FreeNode[]) => {
    const updatedDoc: FreeWorkspaceDoc = { ...get().doc, nodes, updatedAt: new Date().toISOString() };
    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);
    set({ doc: updatedDoc, workspaces });
  },

  setEdges: (edges: FreeEdge[]) => {
    const updatedDoc: FreeWorkspaceDoc = { ...get().doc, edges, updatedAt: new Date().toISOString() };
    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);
    set({ doc: updatedDoc, workspaces });
  },

  addNode: (nodeData: Partial<FreeNode>) => {
    get().pushHistorySnapshot('Add Node');
    const existingCount = get().doc.nodes.length;
    // Smart staggered position so quick-added components cascade cleanly instead of stacking
    const staggeredX = 220 + (existingCount % 6) * 45;
    const staggeredY = 140 + (existingCount % 6) * 40;

    const isContainer = nodeData.data?.category === 'container' || nodeData.data?.shapeType === 'container';
    const isAnnotation = nodeData.data?.category === 'annotation' || nodeData.data?.shapeType === 'annotation';

    const defaultWidth = isContainer ? (nodeData.data?.width || 380) : undefined;
    const defaultHeight = isContainer ? (nodeData.data?.height || 240) : undefined;

    const nodeId = nodeData.id || `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newNode: FreeNode = {
      id: nodeId,
      type: nodeData.type || (isContainer ? 'freeContainer' : isAnnotation ? 'freeAnnotation' : 'freeCustom'),
      position: nodeData.position || { x: staggeredX, y: staggeredY },
      data: {
        id: nodeId,
        name: nodeData.data?.name || 'New Component',
        category: nodeData.data?.category || (isContainer ? 'container' : isAnnotation ? 'annotation' : 'service'),
        technology: nodeData.data?.technology || (isContainer ? 'Boundary' : 'Generic Service'),
        status: 'valid',
        width: defaultWidth,
        height: defaultHeight,
        ...nodeData.data,
      },
    };

    const nodes = [...get().doc.nodes, newNode];
    get().setNodes(nodes);
    set({ selectedNodeIds: [nodeId] });
    return nodeId;
  },

  updateNodeData: (id: string, updates: Partial<FreeNodeData>) => {
    const nodes = get().doc.nodes.map((n) => {
      if (n.id === id) {
        return {
          ...n,
          data: { ...n.data, ...updates },
        };
      }
      return n;
    });
    get().setNodes(nodes);
  },

  deleteSelected: () => {
    const { selectedNodeIds, selectedEdgeIds, doc } = get();
    if (selectedNodeIds.length === 0 && selectedEdgeIds.length === 0) return;

    get().pushHistorySnapshot('Delete Selected');
    const deleteNodeSet = new Set(selectedNodeIds);
    const deleteEdgeSet = new Set(selectedEdgeIds);

    const nodes = doc.nodes.filter((n) => !deleteNodeSet.has(n.id));
    const edges = doc.edges.filter(
      (e) => !deleteEdgeSet.has(e.id) && !deleteNodeSet.has(e.source) && !deleteNodeSet.has(e.target)
    );

    const updatedDoc: FreeWorkspaceDoc = { ...doc, nodes, edges, updatedAt: new Date().toISOString() };
    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);
    set({ doc: updatedDoc, workspaces, selectedNodeIds: [], selectedEdgeIds: [] });
  },

  duplicateSelected: () => {
    const { selectedNodeIds, doc } = get();
    if (selectedNodeIds.length === 0) return;

    get().pushHistorySnapshot('Duplicate Selected');
    const selectedNodes = doc.nodes.filter((n) => selectedNodeIds.includes(n.id));
    const idMap = new Map<string, string>();

    const newNodes: FreeNode[] = selectedNodes.map((n) => {
      const newId = `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      idMap.set(n.id, newId);
      return {
        ...n,
        id: newId,
        position: { x: n.position.x + 40, y: n.position.y + 40 },
        data: {
          ...n.data,
          id: newId,
          name: `${n.data.name} (Copy)`,
        },
      };
    });

    const newEdges: FreeEdge[] = doc.edges
      .filter((e) => idMap.has(e.source) && idMap.has(e.target))
      .map((e) => ({
        ...e,
        id: `edge-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        source: idMap.get(e.source)!,
        target: idMap.get(e.target)!,
        data: { ...e.data },
      }));

    get().setNodes([...doc.nodes, ...newNodes]);
    get().setEdges([...doc.edges, ...newEdges]);
    set({ selectedNodeIds: newNodes.map((n) => n.id) });
  },

  copySelected: () => {
    const { selectedNodeIds, doc } = get();
    const nodes = doc.nodes.filter((n) => selectedNodeIds.includes(n.id));
    const edges = doc.edges.filter((e) => selectedNodeIds.includes(e.source) && selectedNodeIds.includes(e.target));
    set({ clipboardNodes: nodes, clipboardEdges: edges });
  },

  paste: () => {
    const { clipboardNodes, clipboardEdges, doc } = get();
    if (clipboardNodes.length === 0) return;

    get().pushHistorySnapshot('Paste');
    const idMap = new Map<string, string>();

    const newNodes: FreeNode[] = clipboardNodes.map((n) => {
      const newId = `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      idMap.set(n.id, newId);
      return {
        ...n,
        id: newId,
        position: { x: n.position.x + 50, y: n.position.y + 50 },
        data: {
          ...n.data,
          id: newId,
        },
      };
    });

    const newEdges: FreeEdge[] = clipboardEdges
      .filter((e) => idMap.has(e.source) && idMap.has(e.target))
      .map((e) => ({
        ...e,
        id: `edge-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        source: idMap.get(e.source)!,
        target: idMap.get(e.target)!,
        data: { ...e.data },
      }));

    get().setNodes([...doc.nodes, ...newNodes]);
    get().setEdges([...doc.edges, ...newEdges]);
    set({ selectedNodeIds: newNodes.map((n) => n.id) });
  },

  lockNode: (id: string, isLocked) => {
    get().updateNodeData(id, {
      isLocked: isLocked !== undefined ? isLocked : !get().doc.nodes.find((n) => n.id === id)?.data.isLocked,
    });
  },

  setNodeZIndex: (id: string, direction) => {
    const { doc } = get();
    const nodeIndex = doc.nodes.findIndex((n) => n.id === id);
    if (nodeIndex === -1) return;

    get().pushHistorySnapshot('Change Layer Order');
    const nodes = [...doc.nodes];
    const [target] = nodes.splice(nodeIndex, 1);

    if (direction === 'front') {
      nodes.push(target);
    } else if (direction === 'back') {
      nodes.unshift(target);
    } else if (direction === 'forward') {
      const newPos = Math.min(nodes.length, nodeIndex + 1);
      nodes.splice(newPos, 0, target);
    } else if (direction === 'backward') {
      const newPos = Math.max(0, nodeIndex - 1);
      nodes.splice(newPos, 0, target);
    }

    get().setNodes(nodes);
  },

  groupNodes: (nodeIds: string[], title = 'Service Group') => {
    if (nodeIds.length === 0) return;
    get().pushHistorySnapshot('Group Nodes');
    const { doc } = get();
    const targetNodes = doc.nodes.filter((n) => nodeIds.includes(n.id));

    // Calculate bounding box
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    targetNodes.forEach((n) => {
      minX = Math.min(minX, n.position.x);
      minY = Math.min(minY, n.position.y);
      maxX = Math.max(maxX, n.position.x + (n.data.width || 240));
      maxY = Math.max(maxY, n.position.y + (n.data.height || 100));
    });

    const padding = 40;
    const containerId = `container-${Date.now()}`;
    const containerNode: FreeNode = {
      id: containerId,
      type: 'freeContainer',
      position: { x: minX - padding, y: minY - padding - 30 },
      data: {
        id: containerId,
        name: title,
        category: 'container',
        containerType: 'generic-group',
        width: Math.max(300, maxX - minX + padding * 2),
        height: Math.max(200, maxY - minY + padding * 2 + 30),
      },
    };

    // Attach groupId to children
    const updatedNodes = doc.nodes.map((n) => {
      if (nodeIds.includes(n.id)) {
        return { ...n, data: { ...n.data, groupId: containerId } };
      }
      return n;
    });

    get().setNodes([containerNode, ...updatedNodes]);
  },

  ungroupNodes: (containerId: string) => {
    get().pushHistorySnapshot('Ungroup Nodes');
    const { doc } = get();
    const updatedNodes = doc.nodes
      .filter((n) => n.id !== containerId)
      .map((n) => {
        if (n.data.groupId === containerId) {
          const { groupId, ...rest } = n.data;
          return { ...n, data: rest as FreeNodeData };
        }
        return n;
      });
    get().setNodes(updatedNodes);
  },

  alignSelected: (alignment) => {
    const { selectedNodeIds, doc } = get();
    if (selectedNodeIds.length < 2) return;

    get().pushHistorySnapshot(`Align ${alignment}`);
    const selectedNodes = doc.nodes.filter((n) => selectedNodeIds.includes(n.id));

    let targetVal = 0;
    if (alignment === 'left') {
      targetVal = Math.min(...selectedNodes.map((n) => n.position.x));
    } else if (alignment === 'right') {
      targetVal = Math.max(...selectedNodes.map((n) => n.position.x + (n.data.width || 240)));
    } else if (alignment === 'top') {
      targetVal = Math.min(...selectedNodes.map((n) => n.position.y));
    } else if (alignment === 'bottom') {
      targetVal = Math.max(...selectedNodes.map((n) => n.position.y + (n.data.height || 100)));
    } else if (alignment === 'center') {
      const minX = Math.min(...selectedNodes.map((n) => n.position.x));
      const maxX = Math.max(...selectedNodes.map((n) => n.position.x + (n.data.width || 240)));
      targetVal = (minX + maxX) / 2;
    } else if (alignment === 'middle') {
      const minY = Math.min(...selectedNodes.map((n) => n.position.y));
      const maxY = Math.max(...selectedNodes.map((n) => n.position.y + (n.data.height || 100)));
      targetVal = (minY + maxY) / 2;
    }

    const updatedNodes = doc.nodes.map((n) => {
      if (!selectedNodeIds.includes(n.id)) return n;
      const w = n.data.width || 240;
      const h = n.data.height || 100;
      let { x, y } = n.position;

      if (alignment === 'left') x = targetVal;
      if (alignment === 'right') x = targetVal - w;
      if (alignment === 'top') y = targetVal;
      if (alignment === 'bottom') y = targetVal - h;
      if (alignment === 'center') x = targetVal - w / 2;
      if (alignment === 'middle') y = targetVal - h / 2;

      return { ...n, position: { x, y } };
    });

    get().setNodes(updatedNodes);
  },

  distributeSelected: (direction) => {
    const { selectedNodeIds, doc } = get();
    if (selectedNodeIds.length < 3) return;

    get().pushHistorySnapshot(`Distribute ${direction}`);
    const selectedNodes = doc.nodes
      .filter((n) => selectedNodeIds.includes(n.id))
      .sort((a, b) => (direction === 'horizontal' ? a.position.x - b.position.x : a.position.y - b.position.y));

    const first = selectedNodes[0];
    const last = selectedNodes[selectedNodes.length - 1];

    if (direction === 'horizontal') {
      const totalSpan = last.position.x - first.position.x;
      const step = totalSpan / (selectedNodes.length - 1);
      const posMap = new Map<string, number>();
      selectedNodes.forEach((n, idx) => {
        posMap.set(n.id, first.position.x + idx * step);
      });
      get().setNodes(
        doc.nodes.map((n) => (posMap.has(n.id) ? { ...n, position: { ...n.position, x: posMap.get(n.id)! } } : n))
      );
    } else {
      const totalSpan = last.position.y - first.position.y;
      const step = totalSpan / (selectedNodes.length - 1);
      const posMap = new Map<string, number>();
      selectedNodes.forEach((n, idx) => {
        posMap.set(n.id, first.position.y + idx * step);
      });
      get().setNodes(
        doc.nodes.map((n) => (posMap.has(n.id) ? { ...n, position: { ...n.position, y: posMap.get(n.id)! } } : n))
      );
    }
  },

  onConnect: (connection: Connection) => {
    if (!connection.source || !connection.target) return;
    const { doc, validationMode } = get();

    const sourceNode = doc.nodes.find((n) => n.id === connection.source);
    const targetNode = doc.nodes.find((n) => n.id === connection.target);

    let protocol = 'REST';
    let label = 'HTTP / REST';
    let isWarning = false;
    let warningReason: string | undefined;

    if (sourceNode && targetNode && validationMode !== 'OFF') {
      const valRes = validateLocalConnection(sourceNode, targetNode);
      if (valRes.decision === 'BLOCK') {
        get().setPendingBlockedConnection({ connection, validation: valRes });
        return;
      }

      if (valRes.recommended_protocols.length > 0) {
        protocol = valRes.recommended_protocols[0];
        label = protocol;
      }

      if (valRes.decision === 'ALLOW_WITH_WARNING') {
        isWarning = true;
        warningReason = valRes.issues[0]?.reason;
      }
    }

    get().pushHistorySnapshot('Connect Nodes');
    const edgeId = `edge-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newEdge: FreeEdge = {
      id: edgeId,
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
      type: 'freeCustom',
      data: {
        id: edgeId,
        protocol,
        label,
        styleType: 'bezier',
        animated: false,
        isWarning,
        warningReason,
      },
    };

    get().setEdges([...get().doc.edges, newEdge]);
    get().validateCurrentGraph();
  },

  updateEdgeData: (id: string, updates: Partial<FreeEdgeData>) => {
    const edges = get().doc.edges.map((e) => {
      if (e.id === id) {
        return {
          ...e,
          data: { ...e.data, ...updates },
        };
      }
      return e;
    });
    get().setEdges(edges);
  },

  deleteEdge: (id: string) => {
    get().pushHistorySnapshot('Delete Edge');
    const edges = get().doc.edges.filter((e) => e.id !== id);
    get().setEdges(edges);
  },

  undo: () => {
    const { past, future, doc } = get();
    if (past.length === 0) return false;

    const previous = past[past.length - 1];
    const newPast = past.slice(0, -1);
    const newFuture = [{ nodes: doc.nodes, edges: doc.edges }, ...future].slice(0, 30);

    const updatedDoc: FreeWorkspaceDoc = {
      ...doc,
      nodes: previous.nodes,
      edges: previous.edges,
      updatedAt: new Date().toISOString(),
    };

    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);

    set({
      doc: updatedDoc,
      workspaces,
      past: newPast,
      future: newFuture,
      selectedNodeIds: [],
      selectedEdgeIds: [],
    });
    return true;
  },

  redo: () => {
    const { past, future, doc } = get();
    if (future.length === 0) return false;

    const next = future[0];
    const newFuture = future.slice(1);
    const newPast = [...past, { nodes: doc.nodes, edges: doc.edges }].slice(-30);

    const updatedDoc: FreeWorkspaceDoc = {
      ...doc,
      nodes: next.nodes,
      edges: next.edges,
      updatedAt: new Date().toISOString(),
    };

    const workspaces = get().workspaces.map((w) => (w.id === updatedDoc.id ? updatedDoc : w));
    persistWorkspaces(workspaces, updatedDoc.id);

    set({
      doc: updatedDoc,
      workspaces,
      past: newPast,
      future: newFuture,
      selectedNodeIds: [],
      selectedEdgeIds: [],
    });
    return true;
  },

  setGridSnap: (gridSnap) => set({ gridSnap }),
  setShowGrid: (showGrid) => set({ showGrid }),
  setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setGenoDrawerOpen: (isGenoDrawerOpen) => set({ isGenoDrawerOpen }),
  setTemplatesModalOpen: (isTemplatesModalOpen) => set({ isTemplatesModalOpen }),
  setExportModalOpen: (isExportModalOpen) => set({ isExportModalOpen }),
  setConvertModalOpen: (isConvertModalOpen) => set({ isConvertModalOpen }),
}));
