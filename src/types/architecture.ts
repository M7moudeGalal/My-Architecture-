export type ProjectType =
  | 'ecommerce' | 'fintech' | 'healthcare' | 'education'
  | 'social' | 'food_delivery' | 'saas' | 'streaming' | 'iot'
  | 'ai_agent' | 'gaming' | 'crypto_exchange' | 'collaborative_tool' | 'analytics_pipeline' | 'custom';

export type ArchitectureStyle =
  | 'auto' | 'monolith' | 'modular_monolith' | 'microservices' | 'serverless' | 'event_driven'
  | 'cqrs' | 'clean_architecture' | 'service_mesh' | 'rag_ai_pipeline' | 'edge_computing' | 'multi_region' | 'federated_graphql';

export type ScaleLevel = '<1K' | '1K-10K' | '10K-100K' | '100K-1M' | '1M+';
export type TrafficLevel = 'low' | 'moderate' | 'high' | 'very_high' | 'unpredictable';

export type DatabaseType =
  | 'none' | 'postgresql' | 'mysql' | 'sql_server' | 'mongodb' | 'dynamodb' | 'cassandra'
  | 'clickhouse' | 'pinecone' | 'pgvector' | 'milvus' | 'qdrant' | 'weaviate' | 'cockroachdb'
  | 'scylladb' | 'neo4j' | 'turso' | 'supabase' | 'tidb' | 'snowflake' | 'auto';

export type DatabaseStrategy = 'auto' | 'shared' | 'database_per_service' | 'cqrs_read_write_split';

export type CloudProvider = 'none' | 'aws' | 'azure' | 'gcp' | 'cloudflare' | 'hybrid' | 'auto';
export type Containerization = 'none' | 'docker' | 'podman' | 'wasm' | 'auto';
export type Orchestration =
  | 'none' | 'docker_compose' | 'kubernetes' | 'eks' | 'aks' | 'gke' | 'ecs'
  | 'cloud_run' | 'container_apps' | 'cloudflare_workers' | 'fly_io' | 'nomad' | 'auto';

export type CommunicationType = 'rest' | 'graphql' | 'grpc' | 'events' | 'auto';
export type CacheType = 'none' | 'redis' | 'memcached' | 'dragonfly' | 'cloudflare_kv' | 'auto';
export type MessagingType =
  | 'none' | 'kafka' | 'rabbitmq' | 'aws_sqs' | 'azure_service_bus' | 'google_pubsub'
  | 'nats' | 'redpanda' | 'pulsar' | 'kinesis' | 'rabbitmq_streams' | 'auto';

export type AuthType =
  | 'none' | 'jwt' | 'oauth2' | 'openid_connect' | 'auth0' | 'aws_cognito' | 'keycloak'
  | 'clerk' | 'supabase_auth' | 'better_auth' | 'auto';

export type StorageType = 'none' | 'local' | 's3' | 'azure_blob' | 'google_cloud_storage' | 'cloudflare_r2' | 'auto';

export type PriorityKey =
  | 'scalability' | 'performance' | 'security' | 'maintainability'
  | 'cost' | 'simplicity' | 'availability';

export interface ProjectConfig {
  projectType: ProjectType;
  customDescription?: string;
  scale: ScaleLevel;
  traffic: TrafficLevel;
  architecture: ArchitectureStyle;
  database: DatabaseType;
  databaseStrategy: DatabaseStrategy;
  cloud: CloudProvider;
  containerization: Containerization;
  orchestration: Orchestration;
  communication: CommunicationType;
  cache: CacheType;
  messaging: MessagingType;
  auth: AuthType;
  storage: StorageType;
  priorities: PriorityKey[];
}

export type NodeCategory =
  | 'client' | 'gateway' | 'service' | 'database' | 'vector_db' | 'cache'
  | 'queue' | 'storage' | 'cloud' | 'kubernetes' | 'container'
  | 'auth' | 'external' | 'observability' | 'security' | 'ai_model';

export interface ArchitectureNode {
  id: string;
  name: string;
  technology: string;
  category: NodeCategory;
  layer: number;
  status: 'valid' | 'warning' | 'conflict';
  deployment?: string;
  platform?: string;
  communication?: string;
  responsibilities?: string[];
  dependencies?: string[];
  reasoning?: string;
  metadata?: Record<string, unknown>;
}

export type EdgeType = 'sync' | 'async' | 'database' | 'event' | 'cache' | 'storage' | 'stream' | 'vector';

export interface ArchitectureEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  label?: string;
  protocol?: string;
}

export interface ArchitectureGraph {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

export interface ScoreMetrics {
  scalability: number;
  performance: number;
  security: number;
  maintainability: number;
  cost: number;
  complexity: number;
}

export interface ArchitectureScore {
  overall: number;
  metrics: ScoreMetrics;
  breakdown_notes?: Record<string, string>;
}

export interface ArchitectureDecision {
  decision: string;
  reason: string;
}

export interface ArchitecturalDecisionRecord {
  id: string;
  title: string;
  context: string;
  decision: string;
  alternatives_considered?: string[];
  rationale: string;
  tradeoffs?: string[];
  consequences_positive?: string[];
  consequences_negative?: string[];
  confidence?: number;
}

export interface RiskFinding {
  id: string;
  title: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  category: string;
  description: string;
  affected_components?: string[];
  mitigation_strategy: string;
}

export interface GenoMetadata {
  mode: string;
  model: string;
  provider: string;
  fallback_used: boolean;
  execution_time_ms?: number;
}

export type ValidationStatus = 'valid' | 'warning' | 'conflict';

export interface ValidationItem {
  status: ValidationStatus;
  message: string;
  nodes?: string[];
  code?: string;
  severity?: string;
  category?: string;
  explanation?: string;
  recommendations?: string[];
}

export interface ValidationResult {
  valid: ValidationItem[];
  warnings: ValidationItem[];
  conflicts: ValidationItem[];
}

export type AssessmentLevel = 'Optimal' | 'Strong' | 'Moderate' | 'Low' | 'Concerning' | 'Insufficient Information';

export interface CategoryAssessment {
  category: string;
  label: string;
  level: AssessmentLevel;
  positive_evidence: string[];
  concerns: string[];
  reason: string;
  related_components: string[];
}

export interface ArchitectureAssessment {
  overall_summary: string;
  overall_status: string;
  categories: Record<string, CategoryAssessment>;
  strengths_summary?: string[];
  critical_concerns?: string[];
  recommendations?: string[];
}

export interface ArchitectureAlternative {
  name: string;
  style: ArchitectureStyle;
  score: number;
  metrics: ScoreMetrics;
  assessment?: ArchitectureAssessment;
  graph: ArchitectureGraph;
  decisions: ArchitectureDecision[];
  pros?: string[];
  cons?: string[];
  best_for?: string;
  why_not_primary?: string;
}

export interface ArchitectureResult {
  id: string;
  graph: ArchitectureGraph;
  score: ArchitectureScore;
  assessment?: ArchitectureAssessment;
  decisions: ArchitectureDecision[];
  validation: ValidationResult;
  alternatives: ArchitectureAlternative[];
  config: ProjectConfig;
  adrs?: ArchitecturalDecisionRecord[];
  risks?: RiskFinding[];
  assumptions?: string[];
  confidence?: number;
  mermaid?: string;
  geno?: GenoMetadata;
}

export interface ArchitectureDiff {
  added: string[];
  removed: string[];
  changed: string[];
  reason: string;
  added_edges?: string[];
  removed_edges?: string[];
  changed_technologies?: string[];
}

export interface RegenerateResult {
  graph: ArchitectureGraph;
  score: ArchitectureScore;
  decisions: ArchitectureDecision[];
  validation: ValidationResult;
  diff: ArchitectureDiff;
  mermaid?: string;
}

export interface Technology {
  id: string;
  name: string;
  category: string;
  description?: string;
  provider?: string;
  complexity?: number;
  scalability?: number;
  cost?: number;
}

export interface CloudProviderInfo {
  id: string;
  name: string;
  services: string[];
}

