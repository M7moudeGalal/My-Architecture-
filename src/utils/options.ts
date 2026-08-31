import type {
  ProjectType,
  ArchitectureStyle,
  ScaleLevel,
  TrafficLevel,
  DatabaseType,
  DatabaseStrategy,
  CloudProvider,
  Containerization,
  Orchestration,
  CommunicationType,
  CacheType,
  MessagingType,
  AuthType,
  StorageType,
  PriorityKey,
  NodeCategory,
  EdgeType,
} from '@/types/architecture';

export const PROJECT_TYPES: { id: ProjectType; label: string; description: string; icon: string }[] = [
  { id: 'ecommerce', label: 'E-Commerce Platform', description: 'Product catalogs, carts, payment gateways, and order processing', icon: 'ShoppingBag' },
  { id: 'fintech', label: 'FinTech & Banking', description: 'Double-entry ledgers, PCI-DSS compliance, and fraud detection', icon: 'CreditCard' },
  { id: 'ai_agent', label: 'AI Agent & RAG Pipeline', description: 'LLM agents, vector embeddings, semantic retrieval, and tool calling', icon: 'Bot' },
  { id: 'crypto_exchange', label: 'Crypto & Stock Exchange', description: 'Sub-millisecond matching engine, L3 order books, and real-time WebSockets', icon: 'TrendingUp' },
  { id: 'collaborative_tool', label: 'Real-Time Collaboration', description: 'CRDT state synchronization, presence, and live canvas editing', icon: 'Users' },
  { id: 'analytics_pipeline', label: 'Real-Time Analytics & OLAP', description: 'ClickHouse, Kafka stream processing, and massive telemetry ingestion', icon: 'BarChart3' },
  { id: 'healthcare', label: 'Healthcare & Telehealth', description: 'HIPAA-compliant patient records (EHR) and video consultations', icon: 'HeartPulse' },
  { id: 'saas', label: 'B2B Enterprise SaaS', description: 'Multi-tenancy, workspace management, and workflow automation', icon: 'Building2' },
  { id: 'streaming', label: 'Media & Video Streaming', description: 'Adaptive bitrate transcoding, CDN edge delivery, and live broadcasting', icon: 'Video' },
  { id: 'food_delivery', label: 'On-Demand Logistics', description: 'Geospatial driver tracking, dynamic dispatching, and routing', icon: 'Truck' },
  { id: 'gaming', label: 'Multiplayer Gaming', description: 'Game server clusters, matchmaking engines, and state sync', icon: 'Gamepad2' },
  { id: 'iot', label: 'IoT & Telemetry', description: 'MQTT sensor ingestion, time-series data, and device fleet management', icon: 'Cpu' },
  { id: 'social', label: 'Social Network', description: 'Feed generation, direct messaging, user graphs, and media posts', icon: 'Share2' },
  { id: 'education', label: 'EdTech & Learning', description: 'Course management, video streaming, quizzes, and student analytics', icon: 'GraduationCap' },
];

export const ARCHITECTURE_STYLES: {
  id: ArchitectureStyle;
  label: string;
  description: string;
  complexity: number;
  scalability?: number;
  bestFor?: string;
}[] = [
  { id: 'auto', label: 'Auto (AI-Determined)', description: 'Let Geno AI pick the optimal pattern for your scale and priorities', complexity: 0, scalability: 95, bestFor: 'Any modern software platform' },
  { id: 'rag_ai_pipeline', label: 'AI Agent & RAG Vector Pipeline', description: 'Dense vector embeddings, Pinecone/pgvector, and LLM reasoning orchestration', complexity: 3, scalability: 94, bestFor: 'GenAI copilots & semantic search' },
  { id: 'cqrs', label: 'CQRS & Event Sourcing', description: 'Separation of command write mutations and high-throughput query read models', complexity: 4, scalability: 96, bestFor: 'Complex domains with high write & read volume' },
  { id: 'clean_architecture', label: 'Clean & Hexagonal Architecture', description: 'Strict domain isolation with swappable ports and adapters', complexity: 2, scalability: 85, bestFor: 'Enterprise core systems & long-term maintainability' },
  { id: 'edge_computing', label: 'Edge-Native Jamstack & Workers', description: 'Sub-30ms global compute and KV caching at CDN edge points of presence', complexity: 2, scalability: 99, bestFor: 'Global storefronts & ultra-low latency reads' },
  { id: 'microservices', label: 'Microservices Architecture', description: 'Decoupled autonomous services with domain bounded contexts and container clusters', complexity: 4, scalability: 95, bestFor: 'Large engineering organizations & high traffic' },
  { id: 'modular_monolith', label: 'Modular Monolith', description: 'Single deployable artifact with strict internal module contracts and unified database', complexity: 2, scalability: 78, bestFor: 'Startups, MVPs, and rapid developer velocity' },
  { id: 'event_driven', label: 'Event-Driven Architecture', description: 'Asynchronous event streaming and pub/sub message brokers (Kafka/Redpanda)', complexity: 4, scalability: 98, bestFor: 'FinTech ledgers, trading & asynchronous workflows' },
  { id: 'serverless', label: 'Serverless Functions (FaaS)', description: 'Event-triggered stateless compute with instant auto-scaling to zero', complexity: 3, scalability: 95, bestFor: 'Unpredictable burst traffic & webhooks' },
  { id: 'service_mesh', label: 'Service Mesh (Istio / Envoy)', description: 'Zero-trust mutual TLS encryption and traffic shaping sidecars', complexity: 5, scalability: 95, bestFor: 'Enterprise zero-trust Kubernetes clusters' },
];

export const SCALE_LEVELS: { id: ScaleLevel; label: string; description: string }[] = [
  { id: '<1K', label: 'Less than 1,000 users', description: 'Prototypes, MVPs, internal tooling' },
  { id: '1K-10K', label: '1,000 – 10,000 users', description: 'Early-stage startups, growing applications' },
  { id: '10K-100K', label: '10,000 – 100,000 users', description: 'Production businesses with steady growth' },
  { id: '100K-1M', label: '100,000 – 1,000,000 users', description: 'High-scale enterprise products' },
  { id: '1M+', label: '1,000,000+ users', description: 'Hyperscale global consumer platforms' },
];

export const TRAFFIC_LEVELS: { id: TrafficLevel; label: string; description: string }[] = [
  { id: 'low', label: 'Low & Steady', description: 'Predictable, low concurrency access' },
  { id: 'moderate', label: 'Moderate', description: 'Consistent traffic with slight diurnal cycles' },
  { id: 'high', label: 'High Throughput', description: 'Sustained tens of thousands of requests/sec' },
  { id: 'very_high', label: 'Ultra High / Sub-Millisecond', description: 'Hundreds of thousands of req/sec' },
  { id: 'unpredictable', label: 'Spiky / Flash-Sale Driven', description: 'Sudden 100x traffic surges' },
];

export const DATABASE_TYPES: { id: DatabaseType; label: string; category: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)', category: 'smart' },
  { id: 'postgresql', label: 'PostgreSQL', category: 'relational' },
  { id: 'supabase', label: 'Supabase (Postgres + Realtime)', category: 'relational' },
  { id: 'cockroachdb', label: 'CockroachDB (Distributed SQL)', category: 'relational' },
  { id: 'mysql', label: 'MySQL', category: 'relational' },
  { id: 'pinecone', label: 'Pinecone Vector Database', category: 'vector' },
  { id: 'pgvector', label: 'PostgreSQL + pgvector', category: 'vector' },
  { id: 'qdrant', label: 'Qdrant Vector DB', category: 'vector' },
  { id: 'clickhouse', label: 'ClickHouse OLAP', category: 'columnar' },
  { id: 'mongodb', label: 'MongoDB Atlas', category: 'nosql' },
  { id: 'dynamodb', label: 'Amazon DynamoDB', category: 'nosql' },
  { id: 'scylladb', label: 'ScyllaDB (Sub-ms NoSQL)', category: 'nosql' },
  { id: 'cassandra', label: 'Apache Cassandra', category: 'nosql' },
  { id: 'turso', label: 'Turso / LibSQL (Edge SQLite)', category: 'edge' },
];

export const DATABASE_STRATEGIES: { id: DatabaseStrategy; label: string; description: string }[] = [
  { id: 'auto', label: 'Auto (AI-Determined)', description: 'Optimized based on chosen architecture topology' },
  { id: 'shared', label: 'Shared Database', description: 'Single unified database with bounded schema modules' },
  { id: 'database_per_service', label: 'Database-Per-Service', description: 'Isolated independent datastores for microservices' },
  { id: 'cqrs_read_write_split', label: 'CQRS Read/Write Split', description: 'Separate transactional write DB and read view indexes' },
];

export const CLOUD_PROVIDERS: { id: CloudProvider; label: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)' },
  { id: 'aws', label: 'Amazon Web Services (AWS)' },
  { id: 'gcp', label: 'Google Cloud Platform (GCP)' },
  { id: 'azure', label: 'Microsoft Azure' },
  { id: 'cloudflare', label: 'Cloudflare Edge Ecosystem' },
  { id: 'hybrid', label: 'Hybrid / Multi-Cloud' },
];

export const CONTAINERIZATION_OPTIONS: { id: Containerization; label: string; description: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)', description: 'Automatically select container runtime' },
  { id: 'docker', label: 'Docker (OCI Containers)', description: 'Standard container packaging' },
  { id: 'podman', label: 'Podman (Daemonless / Rootless)', description: 'Rootless secure container runtime' },
  { id: 'wasm', label: 'WebAssembly (Wasm / Wasi)', description: 'Ultra-lightweight edge execution' },
  { id: 'none', label: 'Bare-Metal / Serverless FaaS', description: 'Direct function or VM execution' },
];

export const ORCHESTRATION_OPTIONS: { id: Orchestration; label: string; description: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)', description: 'Automatically determine best orchestrator' },
  { id: 'eks', label: 'Amazon EKS (Kubernetes)', description: 'Managed Kubernetes on AWS' },
  { id: 'gke', label: 'Google GKE (Kubernetes)', description: 'Managed Kubernetes on GCP' },
  { id: 'aks', label: 'Azure AKS (Kubernetes)', description: 'Managed Kubernetes on Azure' },
  { id: 'ecs', label: 'AWS ECS Fargate', description: 'Serverless container execution on AWS' },
  { id: 'cloud_run', label: 'Google Cloud Run', description: 'Serverless auto-scaling containers on GCP' },
  { id: 'container_apps', label: 'Azure Container Apps', description: 'Serverless microservices on Azure' },
  { id: 'cloudflare_workers', label: 'Cloudflare Workers', description: 'Edge V8 isolates across 300+ global cities' },
  { id: 'fly_io', label: 'Fly.io MicroVMs', description: 'Global microVM edge clusters' },
  { id: 'docker_compose', label: 'Docker Compose', description: 'Single-node multi-container orchestration' },
  { id: 'none', label: 'None', description: 'No container orchestration' },
];

export const COMMUNICATION_TYPES: { id: CommunicationType; label: string; description: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)', description: 'Determined based on topology style' },
  { id: 'rest', label: 'REST API (HTTP/JSON)', description: 'Standard synchronous web APIs' },
  { id: 'graphql', label: 'GraphQL / Apollo Federation', description: 'Declarative unified schema' },
  { id: 'grpc', label: 'gRPC / Protocol Buffers', description: 'High-performance binary RPC over HTTP/2' },
  { id: 'events', label: 'Event-Driven (WebSockets / PubSub)', description: 'Real-time asynchronous messaging' },
];

export const CACHE_OPTIONS: { id: CacheType; label: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)' },
  { id: 'redis', label: 'Redis Clustered In-Memory Store' },
  { id: 'dragonfly', label: 'Dragonfly Multi-Threaded Cache' },
  { id: 'cloudflare_kv', label: 'Cloudflare Workers KV' },
  { id: 'memcached', label: 'Memcached' },
  { id: 'none', label: 'None' },
];

export const MESSAGING_OPTIONS: { id: MessagingType; label: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)' },
  { id: 'kafka', label: 'Apache Kafka / Amazon MSK' },
  { id: 'redpanda', label: 'Redpanda Streaming (C++ Kafka)' },
  { id: 'nats', label: 'NATS JetStream' },
  { id: 'pulsar', label: 'Apache Pulsar' },
  { id: 'rabbitmq', label: 'RabbitMQ Cluster' },
  { id: 'aws_sqs', label: 'Amazon SQS & SNS' },
  { id: 'google_pubsub', label: 'Google Cloud Pub/Sub' },
  { id: 'azure_service_bus', label: 'Azure Service Bus' },
  { id: 'none', label: 'None' },
];

export const AUTH_OPTIONS: { id: AuthType; label: string; description: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)', description: 'Determined by security requirements' },
  { id: 'jwt', label: 'JSON Web Tokens (JWT)', description: 'Stateless cryptographically signed tokens' },
  { id: 'oauth2', label: 'OAuth 2.0 & OpenID Connect', description: 'Enterprise federated identity' },
  { id: 'clerk', label: 'Clerk User Management', description: 'Complete turnkey user authentication' },
  { id: 'supabase_auth', label: 'Supabase Auth', description: 'Built-in PostgreSQL Row-Level Security auth' },
  { id: 'aws_cognito', label: 'AWS Cognito', description: 'AWS native identity provider' },
  { id: 'keycloak', label: 'Keycloak (Self-Hosted SSO)', description: 'Open source IAM & SSO' },
  { id: 'none', label: 'None (Unprotected)', description: 'No authentication layer' },
];

export const STORAGE_OPTIONS: { id: StorageType; label: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)' },
  { id: 's3', label: 'Amazon S3' },
  { id: 'google_cloud_storage', label: 'Google Cloud Storage' },
  { id: 'azure_blob', label: 'Azure Blob Storage' },
  { id: 'cloudflare_r2', label: 'Cloudflare R2 (Zero Egress Cost)' },
  { id: 'local', label: 'Local Persistent Volume' },
  { id: 'none', label: 'None' },
];

export const PRIORITIES: { id: PriorityKey; label: string; icon: string }[] = [
  { id: 'scalability', label: 'Scalability', icon: 'TrendingUp' },
  { id: 'performance', label: 'Performance', icon: 'Gauge' },
  { id: 'security', label: 'Security', icon: 'ShieldCheck' },
  { id: 'maintainability', label: 'Maintainability', icon: 'Wrench' },
  { id: 'cost', label: 'Cost', icon: 'DollarSign' },
  { id: 'simplicity', label: 'Simplicity', icon: 'Feather' },
  { id: 'availability', label: 'Availability', icon: 'Activity' },
];

export const NODE_CATEGORY_META: Record<NodeCategory, { label: string; icon: string }> = {
  client: { label: 'Client', icon: 'Monitor' },
  gateway: { label: 'Gateway', icon: 'Network' },
  service: { label: 'Service', icon: 'Boxes' },
  database: { label: 'Database', icon: 'Database' },
  vector_db: { label: 'Vector Database', icon: 'Binary' },
  cache: { label: 'Cache', icon: 'Zap' },
  queue: { label: 'Queue', icon: 'ListOrdered' },
  storage: { label: 'Storage', icon: 'HardDrive' },
  cloud: { label: 'Cloud', icon: 'Cloud' },
  kubernetes: { label: 'Kubernetes', icon: 'Ship' },
  container: { label: 'Container', icon: 'Box' },
  auth: { label: 'Auth', icon: 'Lock' },
  external: { label: 'External', icon: 'Globe' },
  security: { label: 'Security', icon: 'ShieldCheck' },
  observability: { label: 'Observability', icon: 'Activity' },
  ai_model: { label: 'AI Model / LLM', icon: 'BrainCircuit' },
};

export const EDGE_TYPE_META: Record<EdgeType, { label: string }> = {
  sync: { label: 'Synchronous REST' },
  async: { label: 'Asynchronous' },
  database: { label: 'Database Connection' },
  event: { label: 'Event Flow' },
  cache: { label: 'In-Memory Cache' },
  storage: { label: 'Blob / Storage API' },
  stream: { label: 'Real-Time Stream' },
  vector: { label: 'Vector k-NN Query' },
};

export function getInfrastructureWarning(
  containerizationOrObj: Containerization | { containerization: Containerization; orchestration: Orchestration },
  orchestrationParam?: Orchestration
): string | null {
  const containerization = typeof containerizationOrObj === 'object' ? containerizationOrObj.containerization : containerizationOrObj;
  const orchestration = typeof containerizationOrObj === 'object' ? containerizationOrObj.orchestration : orchestrationParam;

  if (['eks', 'gke', 'aks', 'kubernetes'].includes(orchestration ?? '') && containerization === 'none') {
    return 'Kubernetes orchestration requires containerized workloads (Docker / Podman).';
  }
  if (orchestration === 'ecs' && containerization === 'none') {
    return 'ECS Fargate requires containerized workloads (Docker / Podman).';
  }
  return null;
}

export function getProjectTypeLabel(id: ProjectType): string {
  return PROJECT_TYPES.find((p) => p.id === id)?.label ?? id;
}

export function formatConfigValue(value: string | undefined): string {
  if (!value) return '';
  return value
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
