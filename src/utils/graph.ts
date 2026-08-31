import type { ArchitectureGraph, ArchitectureNode, EdgeType, NodeCategory } from '@/types/architecture';

const NODE_WIDTH = 270;
const LAYER_HEIGHT = 160;
const NODE_GAP = 50;

export function computeLayout(graph: ArchitectureGraph): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>();
  const layerMap = new Map<number, ArchitectureNode[]>();

  graph.nodes.forEach((node) => {
    const layer = node.layer ?? 1;
    if (!layerMap.has(layer)) {
      layerMap.set(layer, []);
    }
    layerMap.get(layer)!.push(node);
  });

  const sortedLayers = Array.from(layerMap.keys()).sort((a, b) => a - b);

  sortedLayers.forEach((layerIndex, rowIdx) => {
    const rowNodes = layerMap.get(layerIndex)!;
    const totalWidth = rowNodes.length * NODE_WIDTH + (rowNodes.length - 1) * NODE_GAP;
    const startX = 650 - totalWidth / 2;

    rowNodes.forEach((node, colIdx) => {
      positions.set(node.id, {
        x: startX + colIdx * (NODE_WIDTH + NODE_GAP),
        y: 60 + rowIdx * LAYER_HEIGHT,
      });
    });
  });

  return positions;
}

export function groupNodesByLayer(nodes: ArchitectureNode[]): Map<number, ArchitectureNode[]> {
  const layers = new Map<number, ArchitectureNode[]>();
  nodes.forEach((node) => {
    const layer = node.layer;
    if (!layers.has(layer)) {
      layers.set(layer, []);
    }
    layers.get(layer)!.push(node);
  });
  return layers;
}

export function getEdgeStyle(type: EdgeType): { stroke: string; animated: boolean; dashed: boolean } {
  switch (type) {
    case 'sync':
      return { stroke: 'rgb(var(--accent-500))', animated: false, dashed: false };
    case 'async':
      return { stroke: 'rgb(var(--accent-500))', animated: true, dashed: false };
    case 'database':
      return { stroke: 'rgb(var(--success))', animated: false, dashed: false };
    case 'event':
      return { stroke: 'rgb(var(--warning))', animated: true, dashed: true };
    case 'cache':
      return { stroke: 'rgb(var(--warning))', animated: true, dashed: false };
    case 'storage':
      return { stroke: 'rgb(var(--info))', animated: false, dashed: true };
    case 'stream':
      return { stroke: 'rgb(var(--accent-400))', animated: true, dashed: false };
    case 'vector':
      return { stroke: 'rgb(var(--accent-500))', animated: true, dashed: true };
    default:
      return { stroke: 'rgb(var(--content-muted))', animated: false, dashed: false };
  }
}

export function getCategoryColor(category: NodeCategory): string {
  const colors: Record<NodeCategory, string> = {
    client: 'rgb(var(--info))',
    gateway: 'rgb(var(--accent-500))',
    service: 'rgb(var(--accent-400))',
    database: 'rgb(var(--success))',
    vector_db: 'rgb(var(--accent-600))',
    cache: 'rgb(var(--warning))',
    queue: 'rgb(var(--warning))',
    storage: 'rgb(var(--info))',
    cloud: 'rgb(var(--content-secondary))',
    kubernetes: 'rgb(var(--accent-600))',
    container: 'rgb(var(--accent-600))',
    auth: 'rgb(var(--error))',
    external: 'rgb(var(--content-muted))',
    security: 'rgb(var(--error))',
    observability: 'rgb(var(--accent-500))',
    ai_model: 'rgb(var(--accent-400))',
  };
  return colors[category] ?? 'rgb(var(--content-muted))';
}

export function findNode(graph: ArchitectureGraph, nodeId: string): ArchitectureNode | undefined {
  return graph.nodes.find((n) => n.id === nodeId);
}

export function getNodeDependencies(graph: ArchitectureGraph, nodeId: string): ArchitectureNode[] {
  const depIds = graph.edges
    .filter((e) => e.source === nodeId)
    .map((e) => e.target);
  return depIds
    .map((id) => findNode(graph, id))
    .filter((n): n is ArchitectureNode => n !== undefined);
}

export function getNodeDependents(graph: ArchitectureGraph, nodeId: string): ArchitectureNode[] {
  const depIds = graph.edges
    .filter((e) => e.target === nodeId)
    .map((e) => e.source);
  return depIds
    .map((id) => findNode(graph, id))
    .filter((n): n is ArchitectureNode => n !== undefined);
}
