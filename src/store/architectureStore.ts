import { create } from 'zustand';
import type {
  ProjectConfig,
  ArchitectureResult,
  ArchitectureGraph,
  ArchitectureNode,
  ArchitectureScore,
  ArchitectureDecision,
  ValidationResult,
  ArchitectureAlternative,
  ArchitectureDiff,
  RegenerateResult,
} from '@/types/architecture';
import { PRIORITIES } from '@/utils/options';

export type GenerationStage =
  | 'idle' | 'analyzing' | 'detecting' | 'selecting' | 'mapping'
  | 'validating' | 'calculating' | 'building' | 'complete' | 'error';

export const GENERATION_STAGES: { id: GenerationStage; label: string }[] = [
  { id: 'analyzing', label: 'Analyzing requirements' },
  { id: 'detecting', label: 'Detecting system domains' },
  { id: 'selecting', label: 'Selecting architecture style' },
  { id: 'mapping', label: 'Mapping infrastructure' },
  { id: 'validating', label: 'Validating compatibility' },
  { id: 'calculating', label: 'Calculating architecture score' },
  { id: 'building', label: 'Building architecture graph' },
];

const defaultConfig: ProjectConfig = {
  projectType: 'ecommerce',
  scale: '10K-100K',
  traffic: 'moderate',
  architecture: 'auto',
  database: 'auto',
  databaseStrategy: 'auto',
  cloud: 'aws',
  containerization: 'docker',
  orchestration: 'eks',
  communication: 'rest',
  cache: 'auto',
  messaging: 'auto',
  auth: 'jwt',
  storage: 'auto',
  priorities: ['scalability', 'performance', 'security'],
};

interface HistorySnapshot {
  graph: ArchitectureGraph;
  config?: ProjectConfig;
  description?: string;
}

interface ArchitectureState {
  config: ProjectConfig;
  result: ArchitectureResult | null;
  graph: ArchitectureGraph | null;
  selectedNodeId: string | null;
  score: ArchitectureScore | null;
  decisions: ArchitectureDecision[];
  validation: ValidationResult | null;
  alternatives: ArchitectureAlternative[];
  diff: ArchitectureDiff | null;
  generationStage: GenerationStage;
  generationError: string | null;
  isRegenerating: boolean;

  // Undo / Redo History
  past: HistorySnapshot[];
  future: HistorySnapshot[];

  updateConfig: (partial: Partial<ProjectConfig>) => void;
  setConfig: (config: ProjectConfig) => void;
  setResult: (result: ArchitectureResult) => void;
  setGraph: (graph: ArchitectureGraph) => void;
  setSelectedNode: (id: string | null) => void;
  setGenerationStage: (stage: GenerationStage) => void;
  setGenerationError: (error: string | null) => void;
  setRegenerating: (regenerating: boolean) => void;
  applyRegeneration: (result: RegenerateResult) => void;
  applyAlternative: (alt: ArchitectureAlternative) => void;
  applyGenoChatUpdate: (update: {
    updated_graph?: ArchitectureGraph;
    updated_config?: ProjectConfig;
    diff?: ArchitectureDiff;
  }) => void;
  deleteNode: (nodeId: string) => { success: boolean; deletedName?: string };
  undo: () => { success: boolean; restoredCount?: number; description?: string };
  redo: () => { success: boolean; description?: string };
  reset: () => void;
  resetGeneration: () => void;
}

export const useArchitectureStore = create<ArchitectureState>((set, get) => ({
  config: defaultConfig,
  result: null,
  graph: null,
  selectedNodeId: null,
  score: null,
  decisions: [],
  validation: null,
  alternatives: [],
  diff: null,
  generationStage: 'idle',
  generationError: null,
  isRegenerating: false,

  past: [],
  future: [],

  updateConfig: (partial) =>
    set((state) => ({ config: { ...state.config, ...partial } })),

  setConfig: (config) => set({ config }),

  setResult: (result) =>
    set({
      result,
      graph: result.graph,
      score: result.score,
      decisions: result.decisions,
      validation: result.validation,
      alternatives: result.alternatives,
      diff: null,
      generationStage: 'complete',
      generationError: null,
      past: [],
      future: [],
    }),

  setGraph: (graph) =>
    set((state) => {
      if (state.graph && state.graph !== graph) {
        const newPast = [...state.past, { graph: state.graph, config: state.config }].slice(-30);
        return { graph, past: newPast, future: [] };
      }
      return { graph };
    }),

  setSelectedNode: (id) => set({ selectedNodeId: id }),

  setGenerationStage: (stage) => set({ generationStage: stage }),

  setGenerationError: (error) =>
    set({ generationStage: 'error', generationError: error }),

  setRegenerating: (regenerating) => set({ isRegenerating: regenerating }),

  applyRegeneration: (result) =>
    set((state) => {
      const newPast = state.graph ? [...state.past, { graph: state.graph, config: state.config }].slice(-30) : state.past;
      return {
        graph: result.graph,
        score: result.score,
        decisions: result.decisions,
        validation: result.validation,
        diff: result.diff,
        isRegenerating: false,
        past: newPast,
        future: [],
      };
    }),

  applyAlternative: (alt) =>
    set((state) => {
      const newPast = state.graph ? [...state.past, { graph: state.graph, config: state.config }].slice(-30) : state.past;
      return {
        graph: alt.graph,
        score: { overall: alt.score, metrics: alt.metrics },
        decisions: alt.decisions,
        diff: {
          added: alt.graph.nodes.map((n) => n.name),
          removed: state.graph?.nodes.map((n) => n.name) ?? [],
          changed: [],
          reason: `Applied alternative architecture: ${alt.name}`,
        },
        past: newPast,
        future: [],
      };
    }),

  applyGenoChatUpdate: (update) =>
    set((state) => {
      const newGraph = update.updated_graph || state.graph;
      const newConfig = update.updated_config || state.config;
      const newPast = state.graph && update.updated_graph && state.graph !== update.updated_graph
        ? [...state.past, { graph: state.graph, config: state.config, description: 'Geno Modification' }].slice(-30)
        : state.past;

      return {
        graph: newGraph,
        config: newConfig,
        diff: update.diff || state.diff,
        past: newPast,
        future: [],
        result: state.result
          ? {
              ...state.result,
              graph: newGraph || state.result.graph,
              config: newConfig || state.result.config,
            }
          : null,
      };
    }),

  deleteNode: (nodeId: string) => {
    const state = get();
    if (!state.graph) return { success: false };

    const targetNode = state.graph.nodes.find((n) => n.id === nodeId);
    if (!targetNode) return { success: false };

    const newNodes = state.graph.nodes.filter((n) => n.id !== nodeId);
    const newEdges = state.graph.edges.filter((e) => e.source !== nodeId && e.target !== nodeId);
    const newGraph: ArchitectureGraph = { nodes: newNodes, edges: newEdges };

    const newPast = [...state.past, {
      graph: state.graph,
      config: state.config,
      description: `Deleted ${targetNode.name}`,
    }].slice(-30);

    set({
      graph: newGraph,
      selectedNodeId: null,
      past: newPast,
      future: [],
      result: state.result ? { ...state.result, graph: newGraph } : null,
    });

    return { success: true, deletedName: targetNode.name };
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0 || !state.graph) {
      return { success: false };
    }

    const previous = state.past[state.past.length - 1];
    const newPast = state.past.slice(0, -1);
    const newFuture = [{ graph: state.graph, config: state.config, description: previous.description }, ...state.future].slice(0, 30);

    set({
      graph: previous.graph,
      config: previous.config || state.config,
      selectedNodeId: null,
      past: newPast,
      future: newFuture,
      result: state.result
        ? {
            ...state.result,
            graph: previous.graph,
            config: previous.config || state.result.config,
          }
        : null,
    });

    return {
      success: true,
      restoredCount: previous.graph.nodes.length,
      description: previous.description,
    };
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0 || !state.graph) {
      return { success: false };
    }

    const next = state.future[0];
    const newFuture = state.future.slice(1);
    const newPast = [...state.past, { graph: state.graph, config: state.config, description: next.description }].slice(-30);

    set({
      graph: next.graph,
      config: next.config || state.config,
      selectedNodeId: null,
      past: newPast,
      future: newFuture,
      result: state.result
        ? {
            ...state.result,
            graph: next.graph,
            config: next.config || state.result.config,
          }
        : null,
    });

    return {
      success: true,
      description: next.description,
    };
  },

  reset: () =>
    set({
      config: defaultConfig,
      result: null,
      graph: null,
      selectedNodeId: null,
      score: null,
      decisions: [],
      validation: null,
      alternatives: [],
      diff: null,
      generationStage: 'idle',
      generationError: null,
      isRegenerating: false,
      past: [],
      future: [],
    }),

  resetGeneration: () =>
    set({
      generationStage: 'idle',
      generationError: null,
    }),
}));

export function getPriorityLabel(id: string): string {
  return PRIORITIES.find((p) => p.id === id)?.label ?? id;
}
