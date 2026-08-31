import type { Node, Edge } from 'reactflow';
import type { NodeCategory } from './architecture';

export type ConnectionProtocol =
  | 'HTTPS'
  | 'REST'
  | 'gRPC'
  | 'WebSocket'
  | 'SQL'
  | 'Cache'
  | 'Kafka'
  | 'Event'
  | 'Vector'
  | 'Storage'
  | 'Custom';

export type ValidationStatus = 'valid' | 'warning' | 'conflict';

export type DiagramShapeType =
  | 'component'
  | 'rectangle'
  | 'rounded-rectangle'
  | 'circle'
  | 'diamond'
  | 'cylinder'
  | 'cloud'
  | 'document'
  | 'triangle'
  | 'hexagon'
  | 'container'
  | 'annotation'
  | 'text'
  | 'divider';

export type ContainerType =
  | 'vpc'
  | 'subnet'
  | 'cluster'
  | 'region'
  | 'availability-zone'
  | 'namespace'
  | 'domain'
  | 'security-group'
  | 'generic-group';

export type EdgeStyleType = 'bezier' | 'straight' | 'step' | 'smoothstep';

export interface FreeNodeStyle {
  background?: string;
  color?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  borderRadius?: number;
  shadow?: string;
  glow?: boolean;
  glowColor?: string;
  opacity?: number;
  fontSize?: number;
  fontWeight?: 'normal' | 'medium' | 'semibold' | 'bold';
  textAlign?: 'left' | 'center' | 'right';
  iconColor?: string;
}

export interface FreeNodeData {
  id?: string;
  name: string;
  subtitle?: string;
  category: NodeCategory | 'shape' | 'container' | 'annotation' | 'custom';
  shapeType?: DiagramShapeType;
  technology?: string;
  cloudProvider?: 'aws' | 'azure' | 'gcp' | 'generic' | 'on-prem';
  deployment?: string;
  environment?: 'production' | 'staging' | 'development' | 'edge';
  status?: ValidationStatus;
  responsibilities?: string[];
  tags?: string[];
  metadata?: Record<string, unknown>;
  notes?: string;
  icon?: string;
  style?: FreeNodeStyle;
  isLocked?: boolean;
  isHidden?: boolean;
  zIndex?: number;
  parentId?: string;
  groupId?: string;
  containerType?: ContainerType;
  width?: number;
  height?: number;
  isCollapsed?: boolean;
  [key: string]: unknown;
}

export type FreeNode = Node<FreeNodeData>;

export interface FreeEdgeData {
  id?: string;
  protocol?: ConnectionProtocol | string;
  label?: string;
  styleType?: EdgeStyleType;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  animated?: boolean;
  arrowStart?: boolean;
  arrowEnd?: boolean;
  labelBg?: string;
  labelColor?: string;
  direction?: 'forward' | 'reverse' | 'bidirectional';
  dataFlowDescription?: string;
  [key: string]: unknown;
}

export type FreeEdge = Edge<FreeEdgeData>;

export interface FreeWorkspaceDoc {
  id: string;
  name: string;
  description?: string;
  nodes: FreeNode[];
  edges: FreeEdge[];
  viewport?: { x: number; y: number; zoom: number };
  createdAt: string;
  updatedAt: string;
  version: number;
  metadata?: {
    author?: string;
    tags?: string[];
    isFavorite?: boolean;
  };
}

export interface FreeWorkspaceTemplate {
  id: string;
  name: string;
  description: string;
  category: 'cloud' | 'microservices' | 'ai_ml' | 'data' | 'fintech' | 'starter';
  thumbnailIcon?: string;
  tags: string[];
  nodes: FreeNode[];
  edges: FreeEdge[];
}

export interface ComponentCatalogItem {
  id: string;
  name: string;
  subtitle: string;
  category: NodeCategory | 'shape' | 'container' | 'annotation';
  technology: string;
  cloudProvider?: 'aws' | 'azure' | 'gcp' | 'generic';
  shapeType?: DiagramShapeType;
  containerType?: ContainerType;
  defaultIcon: string;
  defaultColor?: string;
  defaultBg?: string;
  defaultBorder?: string;
  tags: string[];
  description?: string;
}

export interface AlignmentGuide {
  type: 'horizontal' | 'vertical';
  position: number;
  start: number;
  end: number;
}
