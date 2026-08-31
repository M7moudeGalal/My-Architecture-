import type {
  ArchitectureResult,
  RegenerateResult,
  ValidationResult,
  Technology,
  CloudProviderInfo,
  ProjectConfig,
  ArchitectureGraph,
  ArchitectureNode,
  ArchitectureEdge,
  ArchitectureScore,
  ArchitectureDecision,
  ArchitectureAlternative,
  ValidationItem,
  ArchitectureDiff,
  ProjectType,
} from '@/types/architecture';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface DomainServiceDef {
  id: string;
  name: string;
  tech: string;
  category?: 'service' | 'auth' | 'gateway' | 'ai_model' | 'vector_db' | 'database';
  responsibilities: string[];
}

const PROJECT_DOMAIN_SERVICES: Record<ProjectType, DomainServiceDef[]> = {
  ai_agent: [
    { id: 'svc-llm-router', name: 'LLM Orchestrator & Router', tech: 'FastAPI / LangChain', category: 'ai_model', responsibilities: ['Prompt Assembly', 'Model Routing', 'Streaming Tokens (SSE)', 'Tool Calling'] },
    { id: 'svc-embedding', name: 'Document Ingestion & Chunking', tech: 'Python / Celery', category: 'service', responsibilities: ['PDF/Doc Parsing', 'Recursive Chunking', 'Embedding Model Inference'] },
    { id: 'svc-tools', name: 'Agent Tool Execution Registry', tech: 'FastAPI / Python', category: 'service', responsibilities: ['Sandboxed Code Runner', 'SQL Query Agent', 'Web Search Connector'] },
    { id: 'svc-workspace', name: 'User & Workspace Service', tech: 'FastAPI / PostgreSQL', category: 'auth', responsibilities: ['Tenant Workspaces', 'Conversation Memory', 'Role-Based Access'] },
  ],
  crypto_exchange: [
    { id: 'svc-matching', name: 'Order Matching Engine', tech: 'Rust / C++', category: 'service', responsibilities: ['L3 In-Memory Order Book', 'Price-Time Priority Matching', 'Deterministic Ring Buffer'] },
    { id: 'svc-order-gw', name: 'WebSocket / FIX Ingress Gateway', tech: 'Go / Rust', category: 'gateway', responsibilities: ['Binary WebSocket Streams', 'FIX Protocol Gateway', 'Nano-second Timestamping'] },
    { id: 'svc-clearing', name: 'Clearing & Settlement Ledger', tech: 'Go / Java', category: 'service', responsibilities: ['Post-Trade Settlement', 'Collateral Margin Checks', 'Cold Wallet Bridge'] },
    { id: 'svc-market-data', name: 'Market Data & Candlestick Feed', tech: 'Go / Python', category: 'service', responsibilities: ['Tick Aggregation', 'OHLCV Generation', 'Zero-Copy Pub/Sub Broadcasts'] },
    { id: 'svc-risk', name: 'Pre-Trade Risk & Margin Engine', tech: 'Rust / Go', category: 'service', responsibilities: ['Real-time Margin Ratio Checks', 'Liquidation Trigger Engine', 'Position Exposure Limits'] },
  ],
  collaborative_tool: [
    { id: 'svc-collab-sync', name: 'CRDT & State Sync Engine', tech: 'Rust / Node.js (Yjs)', category: 'service', responsibilities: ['Conflict-Free Replicated Data Types', 'Cursor Position Broadcasting', 'Document Room Sharding'] },
    { id: 'svc-ws-gateway', name: 'Real-Time WebSocket Gateway', tech: 'Go / NATS', category: 'gateway', responsibilities: ['Persistent Bi-directional WebSockets', 'Connection Pooling', 'Presence Heartbeats'] },
    { id: 'svc-snapshot', name: 'Snapshot & Versioning Engine', tech: 'FastAPI / Python', category: 'service', responsibilities: ['Periodic Document Snapshots', 'Undo/Redo Time Travel', 'Delta Compaction'] },
    { id: 'svc-permissions', name: 'Team Permissions & Auth', tech: 'Node.js / Supabase', category: 'auth', responsibilities: ['Workspace Invites', 'Granular Doc Permissions', 'SSO Integration'] },
  ],
  analytics_pipeline: [
    { id: 'svc-telemetry-gw', name: 'Telemetry Ingestion Gateway', tech: 'Go / Rust', category: 'gateway', responsibilities: ['MQTT / HTTP Ingestion', 'Traffic Spike Buffering', 'Schema Validation'] },
    { id: 'svc-stream-proc', name: 'Real-Time Stream Processor', tech: 'Apache Flink / Spark', category: 'service', responsibilities: ['Windowed Aggregations', 'Anomaly Detection', 'Dead-Letter Filtering'] },
    { id: 'svc-olap-store', name: 'Columnar OLAP Datastore', tech: 'ClickHouse', category: 'database', responsibilities: ['Sub-Second Aggregations', 'Partitioned Column Storage', 'Materialized Views'] },
    { id: 'svc-query-api', name: 'Dashboard & Query API', tech: 'FastAPI / Node.js', category: 'service', responsibilities: ['Analytical Query Execution', 'Redis Hot Query Cache', 'Export Dispatcher'] },
  ],
  food_delivery: [
    { id: 'svc-dispatch', name: 'Geospatial Dispatch Engine', tech: 'Go / Rust', category: 'service', responsibilities: ['Real-Time Driver Tracking', 'Geohash Distance Matrix', 'Automated Courier Dispatching'] },
    { id: 'svc-courier-track', name: 'Real-Time GPS Location Streamer', tech: 'Go / WebSockets', category: 'service', responsibilities: ['GPS Telemetry Ingestion', 'Dead-Reckoning Routing', 'Real-Time ETA Calculations'] },
    { id: 'svc-menu', name: 'Store & Menu Management', tech: 'Node.js / MongoDB', category: 'service', responsibilities: ['Live Menu Availability', 'Store Operating Hours', 'Dynamic Pricing'] },
    { id: 'svc-fulfillment', name: 'Fulfillment & Order State Machine', tech: 'FastAPI / PostgreSQL', category: 'service', responsibilities: ['Live Order Status', 'Saga Coordinator', 'Customer-Courier Messaging'] },
    { id: 'svc-notify', name: 'Notification & SMS Gateway', tech: 'Node.js / Firebase', category: 'service', responsibilities: ['Driver Push Alerts', 'Customer SMS Updates', 'Arrival Alerts'] },
  ],
  gaming: [
    { id: 'svc-matchmaking', name: 'Matchmaking & Lobby Service', tech: 'Go / Agones', category: 'service', responsibilities: ['MMR Elo Matchmaking', 'Lobby Session Allocation', 'Party Grouping'] },
    { id: 'svc-game-server', name: 'Dedicated Game Server Cluster', tech: 'C++ / Unreal Engine / Agones', category: 'service', responsibilities: ['Authoritative 64-128Hz Physics', 'UDP/WebRTC State Sync', 'Anti-Cheat Verification'] },
    { id: 'svc-game-gw', name: 'UDP / WebSocket Game Gateway', tech: 'Go / Rust', category: 'gateway', responsibilities: ['UDP Packet Relaying', 'Client Ping Routing', 'DDoS Mitigation'] },
    { id: 'svc-player-inv', name: 'Player Profile & Inventory Service', tech: 'FastAPI / Node.js', category: 'service', responsibilities: ['Player Progression', 'Cosmetics & Inventory', 'Achievement Tracking'] },
    { id: 'svc-leaderboard', name: 'Global Leaderboard & Stats Engine', tech: 'Go / Redis Sorted Sets', category: 'service', responsibilities: ['Sub-Millisecond Elo Rankings', 'Seasonal Leaderboards', 'Match History Telemetry'] },
  ],
  ecommerce: [
    { id: 'svc-catalog', name: 'Catalog & Search Service', tech: 'FastAPI / Node.js', category: 'service', responsibilities: ['Product Catalog', 'Elastic/Vector Search', 'Inventory Levels'] },
    { id: 'svc-order', name: 'Order & Checkout Service', tech: 'Go / Java', category: 'service', responsibilities: ['Order Placement', 'Cart Validation', 'Saga Coordinator'] },
    { id: 'svc-payment', name: 'Payment Gateway Service', tech: 'Go / Node.js', category: 'service', responsibilities: ['Stripe / PayPal Integration', 'PCI-DSS Tokenization', 'Idempotent Webhooks'] },
    { id: 'svc-user', name: 'User & Account Service', tech: 'FastAPI / Node.js', category: 'auth', responsibilities: ['User Profiles', 'Address Book', 'JWT Token Signing'] },
    { id: 'svc-notification', name: 'Notification Service', tech: 'Node.js / Python', category: 'service', responsibilities: ['Email Receipts', 'SMS Alerts', 'Push Notifications'] },
  ],
  fintech: [
    { id: 'svc-ledger', name: 'Core Banking & Ledger Service', tech: 'Java / Spring Boot', category: 'service', responsibilities: ['Double-Entry Bookkeeping', 'Account Balances', 'Transaction Commit Log'] },
    { id: 'svc-pay-proc', name: 'Payment Processing Engine', tech: 'Go / C++', category: 'service', responsibilities: ['ACH / Wire / Card Rails', 'Idempotency Gating', 'Settlement Batches'] },
    { id: 'svc-fraud', name: 'Real-Time Fraud & AML Service', tech: 'Python / Rust', category: 'service', responsibilities: ['ML Risk Scoring', 'Velocity Checks', 'Sanction List Screening'] },
    { id: 'svc-auth-kyc', name: 'Identity & KYC Verification', tech: 'Go / FastAPI', category: 'auth', responsibilities: ['Biometric KYC', 'OAuth2 / OIDC', 'MFA Verification'] },
    { id: 'svc-audit', name: 'Audit & Compliance Reporting', tech: 'Java / Python', category: 'service', responsibilities: ['Immutable Audit Trails', 'Tax Summaries', 'Central Bank Reporting'] },
  ],
  healthcare: [
    { id: 'svc-ehr', name: 'Electronic Health Records (EHR)', tech: 'FastAPI / PostgreSQL', category: 'service', responsibilities: ['Encrypted Medical History', 'FHIR / HL7 Interoperability', 'Prescription Records'] },
    { id: 'svc-teleconsult', name: 'Video & Teleconsultation Service', tech: 'Node.js / WebRTC', category: 'service', responsibilities: ['P2P Video Signaling', 'Live Consultation Rooms', 'Doctor Availability Scheduling'] },
    { id: 'svc-patient-portal', name: 'Patient & Appointment Portal', tech: 'FastAPI / Python', category: 'service', responsibilities: ['Appointment Booking', 'Insurance Eligibility Checks', 'Patient Profile'] },
    { id: 'svc-hipaa-audit', name: 'HIPAA Audit & KMS Vault', tech: 'Go / AWS KMS', category: 'service', responsibilities: ['Immutable Access Logs', 'KMS Envelope Encryption', 'Emergency Break-Glass Audit'] },
  ],
  saas: [
    { id: 'svc-workspace', name: 'Multi-Tenant Workspace Service', tech: 'FastAPI / PostgreSQL RLS', category: 'service', responsibilities: ['Tenant Provisioning', 'Row-Level Security Context', 'Feature Flags'] },
    { id: 'svc-workflow', name: 'Workflow Automation Engine', tech: 'Python / Temporal', category: 'service', responsibilities: ['Async Job Execution', 'Trigger/Action Rules', 'Webhook Dispatcher'] },
    { id: 'svc-billing', name: 'Subscription & Metered Billing', tech: 'Go / Node.js', category: 'service', responsibilities: ['Stripe Billing', 'Seat Metering', 'Invoice Generation'] },
    { id: 'svc-sso', name: 'Enterprise SSO & SCIM', tech: 'FastAPI / SAML2', category: 'auth', responsibilities: ['SAML 2.0 / Okta', 'Directory Sync (SCIM)', 'Role-Based Access Control'] },
  ],
  streaming: [
    { id: 'svc-transcoding', name: 'Video Transcoding & HLS Worker', tech: 'C++ / FFmpeg', category: 'service', responsibilities: ['Adaptive Bitrate Transcoding', 'HLS/DASH Chunking', 'Thumbnail Generation'] },
    { id: 'svc-broadcast', name: 'Live Broadcast Gateway', tech: 'Go / RTMP / WebRTC', category: 'gateway', responsibilities: ['Ingest RTMP Streams', 'Edge Relay Distribution', 'Low-Latency Playback'] },
    { id: 'svc-media-catalog', name: 'Video Catalog & Recommendation', tech: 'FastAPI / Python', category: 'service', responsibilities: ['VOD Metadata', 'Personalized Feed', 'Watch History Storage'] },
  ],
  iot: [
    { id: 'svc-mqtt', name: 'MQTT Device Gateway', tech: 'EMQX / Go', category: 'gateway', responsibilities: ['MQTT Sensor Ingestion', 'mTLS Device Auth', 'Keepalive Heartbeats'] },
    { id: 'svc-telemetry', name: 'Time-Series Telemetry Processor', tech: 'Apache Flink / Rust', category: 'service', responsibilities: ['Windowed Sensor Averages', 'Threshold Anomaly Alerts', 'Downsampling Pipeline'] },
    { id: 'svc-fleet', name: 'Device Fleet & Shadow Service', tech: 'FastAPI / PostgreSQL', category: 'service', responsibilities: ['Device Twins / Desired State', 'OTA Firmware Updates', 'Provisioning Keys'] },
  ],
  social: [
    { id: 'svc-feed', name: 'Feed Generation & Fanout Engine', tech: 'Go / Redis', category: 'service', responsibilities: ['Fanout-on-Write / Read', 'Personalized Timeline Ranking', 'Story Feeds'] },
    { id: 'svc-graph', name: 'Social Graph & Relation Service', tech: 'FastAPI / Neo4j', category: 'service', responsibilities: ['Follower/Following Graphs', 'Friend Suggestions', 'Block Lists'] },
    { id: 'svc-posts', name: 'Posts & Media Service', tech: 'Node.js / S3', category: 'service', responsibilities: ['Post CRUD', 'Image Compression', 'Hashtag Indexing'] },
    { id: 'svc-chat', name: 'Real-Time Direct Messaging', tech: 'Go / WebSockets', category: 'service', responsibilities: ['P2P Chat Rooms', 'Read Receipts', 'Typing Indicators'] },
  ],
  education: [
    { id: 'svc-courses', name: 'Course & Curriculum Service', tech: 'FastAPI / PostgreSQL', category: 'service', responsibilities: ['Lesson Structure', 'Rich Content Modules', 'Instructor Portals'] },
    { id: 'svc-quiz', name: 'Quiz & Assessment Engine', tech: 'Node.js / Redis', category: 'service', responsibilities: ['Live Quizzes', 'Automated Grading', 'Code Evaluation Sandbox'] },
    { id: 'svc-progress', name: 'Student Analytics & Progress', tech: 'FastAPI / Python', category: 'service', responsibilities: ['Completion Tracking', 'Certificate Issuance', 'Learning Paths'] },
  ],
  custom: [
    { id: 'svc-core', name: 'Core Application Service', tech: 'FastAPI / Node.js', category: 'service', responsibilities: ['Business Logic', 'Domain API', 'State Coordination'] },
    { id: 'svc-auth', name: 'Authentication & Profile Service', tech: 'FastAPI / JWT', category: 'auth', responsibilities: ['User Authentication', 'Token Issuance', 'Profile Management'] },
  ],
};

function buildGraph(config: ProjectConfig): ArchitectureGraph {
  const nodes: ArchitectureNode[] = [];
  const edges: ArchitectureEdge[] = [];

  const pType = config.projectType || 'ecommerce';

  // Client Layer
  nodes.push({
    id: 'client-web',
    name: 'Client Applications (Web / Mobile)',
    technology: 'React / React Native / PWA',
    category: 'client',
    layer: 0,
    status: 'valid',
    deployment: 'Edge CDN / Stores',
    communication: 'HTTPS / WSS',
    responsibilities: ['User Interface', 'Client State', 'API Dispatch'],
    reasoning: 'Multi-platform client interface connecting to backend via secure TLS.',
  });

  // Gateway Layer
  const gatewayTech =
    config.communication === 'graphql' ? 'Apollo GraphQL Router' :
    config.communication === 'grpc' ? 'Envoy gRPC Gateway' :
    config.cloud === 'cloudflare' ? 'Cloudflare API Gateway & CDN' :
    'Kong / ALB API Gateway';

  nodes.push({
    id: 'api-gateway',
    name: 'API Gateway & Ingress',
    technology: gatewayTech,
    category: 'gateway',
    layer: 1,
    status: 'valid',
    deployment: config.cloud === 'aws' ? 'AWS ALB' : config.cloud === 'gcp' ? 'GCP Gateway' : config.cloud === 'cloudflare' ? 'Cloudflare Edge' : 'Managed Ingress',
    platform: config.cloud === 'aws' ? 'AWS' : config.cloud === 'azure' ? 'Azure' : config.cloud === 'gcp' ? 'GCP' : 'Cloud',
    communication: config.communication === 'auto' ? 'REST / WSS' : config.communication.toUpperCase(),
    responsibilities: ['TLS Termination', 'Rate Limiting', 'Authentication Proxy', 'Request Routing'],
    dependencies: ['client-web'],
    reasoning: 'Unified entrypoint shielding internal services, managing token claims, and enforcing rate limiting.',
  });

  edges.push({ id: 'e-client-gw', source: 'client-web', target: 'api-gateway', type: 'sync', label: 'HTTPS / WSS' });

  // Domain Services Layer
  const domainServices = PROJECT_DOMAIN_SERVICES[pType] ?? PROJECT_DOMAIN_SERVICES.ecommerce;
  const serviceNodesList: ArchitectureNode[] = [];

  for (const svc of domainServices) {
    const nodeCat = (svc.category ?? 'service') as ArchitectureNode['category'];
    const nodeLayer = nodeCat === 'database' || nodeCat === 'vector_db' ? 3 : 2;

    const node: ArchitectureNode = {
      id: svc.id,
      name: svc.name,
      technology: svc.tech,
      category: nodeCat,
      layer: nodeLayer,
      status: 'valid',
      deployment: config.cloud === 'aws' ? 'Amazon EKS Pod' : config.cloud === 'gcp' ? 'Google GKE Pod' : 'Managed Container Service',
      platform: config.cloud.toUpperCase(),
      communication: config.communication === 'auto' ? 'REST' : config.communication.toUpperCase(),
      responsibilities: svc.responsibilities,
      dependencies: nodeLayer === 2 ? ['api-gateway'] : [],
      reasoning: `Encapsulates domain logic and bounded context for ${svc.name}.`,
    };

    nodes.push(node);
    if (nodeLayer === 2) {
      serviceNodesList.push(node);
      edges.push({ id: `e-gw-${svc.id}`, source: 'api-gateway', target: svc.id, type: 'sync', label: 'REST / RPC' });
    }
  }

  // Specialized Vector Database for AI Agent
  if (pType === 'ai_agent' || config.architecture === 'rag_ai_pipeline') {
    const vectorDbTech = config.database === 'pinecone' ? 'Pinecone Serverless Vector DB' : config.database === 'qdrant' ? 'Qdrant Vector DB' : 'PostgreSQL (pgvector)';
    nodes.push({
      id: 'db-vector',
      name: `Vector Datastore (${vectorDbTech})`,
      technology: vectorDbTech,
      category: 'vector_db',
      layer: 3,
      status: 'valid',
      platform: 'Managed Vector Index',
      communication: 'Vector k-NN API',
      responsibilities: ['HNSW Vector Indexing', 'Cosine Similarity Search', 'Sub-50ms Retrieval'],
      reasoning: 'High-performance vector database indexing dense text embeddings for semantic context retrieval.',
    });

    const llmSvc = serviceNodesList.find((s) => s.id.includes('llm') || s.id.includes('embedding')) ?? serviceNodesList[0];
    if (llmSvc) {
      edges.push({ id: `e-${llmSvc.id}-vector`, source: llmSvc.id, target: 'db-vector', type: 'vector', label: 'k-NN Semantic Query' });
    }
  }

  // Primary Database
  const hasExistingDb = nodes.some((n) => n.category === 'database');
  if (!hasExistingDb && config.database !== 'none') {
    const dbTech =
      config.database === 'clickhouse' ? 'ClickHouse OLAP' :
      config.database === 'pinecone' ? 'Amazon RDS PostgreSQL' :
      config.database === 'supabase' ? 'Supabase PostgreSQL (Realtime)' :
      config.database === 'mongodb' ? 'MongoDB Atlas Cluster' :
      config.database === 'cassandra' ? 'Apache Cassandra Cluster' :
      config.database === 'cockroachdb' ? 'CockroachDB Distributed SQL' :
      'PostgreSQL (Multi-AZ RDS)';

    nodes.push({
      id: 'db-primary',
      name: `Primary Database (${dbTech})`,
      technology: dbTech,
      category: 'database',
      layer: 3,
      status: 'valid',
      platform: config.cloud === 'aws' ? 'AWS RDS' : config.cloud === 'gcp' ? 'Cloud SQL' : 'Managed Database Tier',
      communication: 'SQL / Pool',
      responsibilities: ['ACID Transactional Persistence', 'Automated Daily Backups', 'Read Replicas'],
      reasoning: 'System of record providing high-durability transactional consistency and relational integrity.',
    });

    for (const svc of serviceNodesList.slice(0, 3)) {
      edges.push({ id: `e-${svc.id}-db`, source: svc.id, target: 'db-primary', type: 'database', label: 'SQL / Pool' });
    }
  }

  // In-Memory Cache
  if (config.cache !== 'none') {
    const cacheTech = config.cache === 'dragonfly' ? 'Dragonfly In-Memory DB' : config.cache === 'cloudflare_kv' ? 'Cloudflare Workers KV' : 'Redis Clustered In-Memory';
    nodes.push({
      id: 'cache-redis',
      name: `Cache (${cacheTech})`,
      technology: cacheTech,
      category: 'cache',
      layer: 2,
      status: 'valid',
      platform: config.cloud === 'aws' ? 'AWS ElastiCache' : 'Managed Cache Tier',
      communication: 'RESP Protocol',
      responsibilities: ['Sub-Millisecond Read Caching', 'API Rate Limiting', 'Session Token Storage'],
      reasoning: 'In-memory cache absorbing read-heavy traffic and protecting primary database from contention.',
    });

    for (const svc of serviceNodesList.slice(0, 2)) {
      edges.push({ id: `e-${svc.id}-cache`, source: svc.id, target: 'cache-redis', type: 'cache', label: 'Cache Query' });
    }
  }

  // Message Broker / Event Stream
  if (config.messaging !== 'none') {
    const msgTech =
      config.messaging === 'redpanda' ? 'Redpanda Streaming (C++ Kafka)' :
      config.messaging === 'nats' ? 'NATS JetStream Pub/Sub' :
      config.messaging === 'aws_sqs' ? 'Amazon SQS & SNS' :
      config.messaging === 'google_pubsub' ? 'Google Cloud Pub/Sub' :
      config.messaging === 'rabbitmq' ? 'RabbitMQ Cluster' :
      'Apache Kafka Distributed Bus';

    nodes.push({
      id: 'queue-messaging',
      name: `Event Broker (${msgTech})`,
      technology: msgTech,
      category: 'queue',
      layer: 2,
      status: 'valid',
      platform: config.cloud === 'aws' ? 'AWS MSK' : 'Distributed Streaming Bus',
      communication: 'Event Stream / PubSub',
      responsibilities: ['Asynchronous Pub/Sub', 'Spike Buffering', 'Event Sourcing'],
      reasoning: 'Decouples producer and consumer services, enabling eventual consistency and asynchronous event logging.',
    });

    if (serviceNodesList.length >= 2) {
      edges.push({ id: `e-${serviceNodesList[0].id}-queue`, source: serviceNodesList[0].id, target: 'queue-messaging', type: 'event', label: 'Publish Event' });
      edges.push({ id: `e-queue-${serviceNodesList[1].id}`, source: 'queue-messaging', target: serviceNodesList[1].id, type: 'event', label: 'Consume Event' });
    }
  }

  // Object Storage
  if (config.storage !== 'none') {
    const storageTech = config.cloud === 'cloudflare' ? 'Cloudflare R2' : config.cloud === 'gcp' ? 'Google Cloud Storage' : config.cloud === 'azure' ? 'Azure Blob Storage' : 'Amazon S3';
    nodes.push({
      id: 'storage-blob',
      name: `Object Storage (${storageTech})`,
      technology: storageTech,
      category: 'storage',
      layer: 3,
      status: 'valid',
      platform: 'Serverless Blob Store',
      communication: 'S3 REST API',
      responsibilities: ['File Uploads', 'Document Blobs', 'Raw Media Assets'],
      reasoning: 'Serverless object storage providing 99.999999999% durability and direct presigned uploads.',
    });

    if (serviceNodesList.length > 0) {
      edges.push({ id: `e-${serviceNodesList[0].id}-storage`, source: serviceNodesList[0].id, target: 'storage-blob', type: 'storage', label: 'Presigned S3 API' });
    }
  }

  return { nodes, edges };
}

function buildScore(config: ProjectConfig, _graph: ArchitectureGraph): ArchitectureScore {
  const baseScore = 80;
  const priorityBoost: Record<string, number> = {};
  config.priorities.forEach((p, i) => {
    priorityBoost[p] = 8 - i * 2;
  });

  const scalability = Math.min(98, baseScore + (priorityBoost.scalability ?? 0) + (config.architecture === 'microservices' || config.architecture === 'event_driven' ? 8 : 0));
  const performance = Math.min(98, baseScore + (priorityBoost.performance ?? 0) + (config.cache !== 'none' ? 6 : 0));
  const security = Math.min(98, baseScore + (priorityBoost.security ?? 0) + (config.auth !== 'none' ? 6 : 0));
  const maintainability = Math.min(95, baseScore + (priorityBoost.maintainability ?? 0));
  const cost = Math.min(95, baseScore + (priorityBoost.cost ?? 0));
  const complexity = Math.max(45, 90 - (config.architecture === 'microservices' ? 15 : 0));

  const overall = Math.round(
    (scalability + performance + security + maintainability + cost + complexity) / 6,
  );

  return {
    overall,
    metrics: { scalability, performance, security, maintainability, cost, complexity },
  };
}

function buildDecisions(config: ProjectConfig, _graph: ArchitectureGraph): ArchitectureDecision[] {
  const decisions: ArchitectureDecision[] = [];
  const pType = config.projectType || 'ecommerce';

  if (pType === 'ai_agent') {
    decisions.push({
      decision: 'Implement RAG Vector Pipeline Architecture',
      reason: 'Pairs dense vector embeddings with Pinecone/pgvector and asynchronous document chunking workers for sub-50ms semantic search with LLM reasoning.',
    });
  } else if (pType === 'crypto_exchange') {
    decisions.push({
      decision: 'Deploy L3 In-Memory Order Matching Engine with Redpanda Streaming',
      reason: 'Guarantees sub-millisecond price-time priority execution with zero-copy event streaming and deterministic state snapshots.',
    });
  } else if (pType === 'collaborative_tool') {
    decisions.push({
      decision: 'Adopt CRDT State Synchronization & WebSockets',
      reason: 'Conflict-Free Replicated Data Types (Yjs) with NATS JetStream enable zero-latency multi-user canvas and document editing.',
    });
  } else if (pType === 'analytics_pipeline') {
    decisions.push({
      decision: 'Implement Columnar ClickHouse OLAP with Kafka Stream Processor',
      reason: 'Enables high-throughput ingestion of telemetry streams and sub-second analytical aggregations across billions of rows.',
    });
  } else if (pType === 'food_delivery') {
    decisions.push({
      decision: 'Deploy Geospatial Driver Dispatch Microservices with MongoDB',
      reason: '2dsphere spatial indexing with live WebSocket location streaming maximizes courier dispatch efficiency and reduces customer ETAs.',
    });
  } else if (pType === 'gaming') {
    decisions.push({
      decision: 'Deploy Dedicated Game Server Clusters on Agones & Redis Leaderboards',
      reason: 'Authoritative physics simulation with UDP state relaying ensures fair gameplay and sub-millisecond global leaderboard queries.',
    });
  } else {
    decisions.push({
      decision: 'Implement Production Distributed Architecture',
      reason: `Configured to support ${config.scale} users with high availability, isolated failure domains, and managed cloud infrastructure.`,
    });
  }

  decisions.push({
    decision: `Deploy Managed Database Tier on ${config.cloud.toUpperCase()}`,
    reason: 'Provides automated daily backups, multi-AZ high availability failover, and strict transactional ACID durability.',
  });

  return decisions;
}

function buildValidation(config: ProjectConfig, _graph: ArchitectureGraph): ValidationResult {
  const valid: ValidationItem[] = [
    {
      status: 'valid',
      message: `Topology aligned with target scale (${config.scale}) and traffic characteristics.`,
      severity: 'INFO',
      category: 'SCALABILITY',
      explanation: 'Component allocation accommodates anticipated user concurrency without bottlenecking.',
    },
    {
      status: 'valid',
      message: `Managed ${config.cloud.toUpperCase()} cloud services configured with automated redundancy.`,
      severity: 'INFO',
      category: 'OPERATIONS',
      explanation: 'Cloud managed services minimize manual patching and operational overhead.',
    },
  ];

  const warnings: ValidationItem[] = [];
  const conflicts: ValidationItem[] = [];

  if (config.cache === 'none' && (config.traffic === 'high' || config.traffic === 'very_high')) {
    warnings.push({
      status: 'warning',
      message: 'High traffic profile without distributed cache may increase database read contention.',
      severity: 'WARNING',
      category: 'PERFORMANCE',
      explanation: 'Consider adding Redis or Dragonfly to absorb read-heavy query spikes.',
    });
  }

  return { valid, warnings, conflicts };
}

function buildAlternatives(config: ProjectConfig, graph: ArchitectureGraph): ArchitectureAlternative[] {
  const alternatives: ArchitectureAlternative[] = [];
  const currentStyle = config.architecture;

  const altStyles = ['microservices', 'modular_monolith', 'serverless', 'event_driven'].filter(
    (s) => s !== currentStyle,
  );

  for (const style of altStyles.slice(0, 2)) {
    const altConfig = { ...config, architecture: style as typeof config.architecture };
    const altGraph = buildGraph(altConfig);
    const altScore = buildScore(altConfig, altGraph);
    alternatives.push({
      name: style === 'modular_monolith' ? 'Modular Monolith' : style.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      style: style as typeof config.architecture,
      score: altScore.overall,
      metrics: altScore.metrics,
      graph: altGraph,
      decisions: buildDecisions(altConfig, altGraph),
      pros: ['Decoupled boundaries', 'Optimized resource allocation'],
      cons: ['Additional deployment configuration'],
    });
  }

  return alternatives.sort((a, b) => b.score - a.score);
}

export const mockApi = {
  async generateArchitecture(config: ProjectConfig): Promise<ArchitectureResult> {
    await delay(600);
    const graph = buildGraph(config);
    const score = buildScore(config, graph);
    const decisions = buildDecisions(config, graph);
    const validation = buildValidation(config, graph);
    const alternatives = buildAlternatives(config, graph);

    return {
      id: `arch-${Date.now()}`,
      graph,
      score,
      decisions,
      validation,
      alternatives,
      config,
    };
  },

  async generateWithGeno(prompt: string): Promise<ArchitectureResult> {
    await delay(800);
    const lower = prompt.toLowerCase();
    let pType: ProjectType = 'saas';
    if (lower.includes('rag') || lower.includes('ai') || lower.includes('vector')) pType = 'ai_agent';
    else if (lower.includes('crypto') || lower.includes('trading') || lower.includes('exchange')) pType = 'crypto_exchange';
    else if (lower.includes('collab') || lower.includes('crdt') || lower.includes('canvas')) pType = 'collaborative_tool';
    else if (lower.includes('analytics') || lower.includes('telemetry') || lower.includes('clickhouse')) pType = 'analytics_pipeline';
    else if (lower.includes('game') || lower.includes('gaming') || lower.includes('multiplayer')) pType = 'gaming';
    else if (lower.includes('food') || lower.includes('deliver') || lower.includes('ride')) pType = 'food_delivery';

    const cfg: ProjectConfig = {
      projectType: pType,
      customDescription: prompt,
      scale: '100K-1M',
      traffic: 'high',
      architecture: pType === 'ai_agent' ? 'rag_ai_pipeline' : pType === 'crypto_exchange' || pType === 'analytics_pipeline' ? 'event_driven' : 'microservices',
      database: pType === 'ai_agent' ? 'pinecone' : pType === 'analytics_pipeline' ? 'clickhouse' : 'postgresql',
      databaseStrategy: 'database_per_service',
      cloud: 'aws',
      containerization: 'docker',
      orchestration: 'eks',
      communication: pType === 'collaborative_tool' ? 'events' : 'rest',
      cache: 'redis',
      messaging: pType === 'crypto_exchange' ? 'redpanda' : 'kafka',
      auth: 'jwt',
      storage: 's3',
      priorities: ['scalability', 'performance', 'security'],
    };

    return this.generateArchitecture(cfg);
  },

  async chatWithGeno(message: string, currentConfig?: ProjectConfig, currentGraph?: ArchitectureGraph) {
    await delay(600);
    return {
      answer: `Geno AI evaluated your request: "${message}". The architecture topology has been verified for optimal resilience and throughput.`,
      architecture_changes: ['Configured high-availability multi-AZ deployment', 'Enabled distributed connection pooling'],
      affected_components: ['API Gateway', 'Primary Database'],
      updated_config: currentConfig,
      updated_graph: currentGraph,
    };
  },

  async optimizeWithGeno(currentConfig: ProjectConfig, target: string) {
    await delay(600);
    const updated = { ...currentConfig };
    const graph = buildGraph(updated);
    const score = buildScore(updated, graph);
    const validation = buildValidation(updated, graph);
    return {
      optimized_config: updated,
      graph,
      score,
      validation,
      diff: { added: ['Cost Optimizer Task'], removed: [], changed: [], reason: `Optimized for ${target}` },
      explanation: `Applied architecture optimizations targeted at ${target}.`,
    };
  },

  async migrateWithGeno(currentConfig: ProjectConfig, targetCloud: string) {
    await delay(600);
    const updated = { ...currentConfig, cloud: targetCloud as typeof currentConfig.cloud };
    const graph = buildGraph(updated);
    const score = buildScore(updated, graph);
    const validation = buildValidation(updated, graph);
    return {
      migrated_config: updated,
      graph,
      score,
      validation,
      diff: { added: [`${targetCloud.toUpperCase()} Managed Services`], removed: [], changed: [], reason: `Migrated to ${targetCloud}` },
      migration_steps: [`Provision ${targetCloud.toUpperCase()} VPC`, `Migrate databases to managed ${targetCloud.toUpperCase()} datastores`],
      migration_risks: ['DNS cutover propagation delay'],
    };
  },

  async validateArchitecture(config: ProjectConfig, graph?: ArchitectureGraph): Promise<ValidationResult> {
    await delay(400);
    return buildValidation(config, graph ?? buildGraph(config));
  },

  async regenerateArchitecture(_archId: string, config: ProjectConfig): Promise<RegenerateResult> {
    await delay(600);
    const graph = buildGraph(config);
    const score = buildScore(config, graph);
    const decisions = buildDecisions(config, graph);
    const validation = buildValidation(config, graph);

    const diff: ArchitectureDiff = {
      added: [],
      removed: [],
      changed: ['API Gateway', 'Services Tier'],
      reason: 'Configuration parameter updated by user.',
    };

    return { graph, score, decisions, validation, diff };
  },

  async getTechnologies(): Promise<Technology[]> {
    await delay(200);
    return [
      { id: 'react', name: 'React', category: 'frontend' },
      { id: 'fastapi', name: 'FastAPI', category: 'backend' },
      { id: 'postgresql', name: 'PostgreSQL', category: 'database' },
      { id: 'redis', name: 'Redis', category: 'cache' },
      { id: 'kafka', name: 'Kafka', category: 'messaging' },
      { id: 'pinecone', name: 'Pinecone', category: 'vector' },
      { id: 'clickhouse', name: 'ClickHouse', category: 'columnar' },
    ];
  },

  async getClouds(): Promise<CloudProviderInfo[]> {
    await delay(200);
    return [
      { id: 'aws', name: 'AWS', services: ['EC2', 'EKS', 'RDS', 'S3', 'ElastiCache'] },
      { id: 'azure', name: 'Azure', services: ['AKS', 'Azure SQL', 'Blob Storage'] },
      { id: 'gcp', name: 'GCP', services: ['GKE', 'Cloud SQL', 'Cloud Storage'] },
      { id: 'cloudflare', name: 'Cloudflare', services: ['Workers', 'R2', 'KV'] },
    ];
  },
};

