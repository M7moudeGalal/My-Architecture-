from typing import List, Dict, Any, Optional, Union
from ..domain.enums import (
    ArchitectureStyle,
    CloudProvider,
    DatabaseType,
    CacheType,
    MessagingType,
    StorageType,
    NodeCategory,
    ArchitectureLayer,
    EdgeType,
    ValidationStatus,
    ConnectionProtocol,
)
from ..domain.models import (
    ProjectConfig,
    ArchitectureNode,
    ArchitectureEdge,
    ArchitectureGraph,
)
from ..knowledge.loader import knowledge_loader
from .domain_engine import DomainEngine

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class ArchitectureEngine:
    def __init__(self):
        self.knowledge = knowledge_loader
        self.domain_engine = DomainEngine()

    def generate_graph(self, config: ProjectConfig) -> ArchitectureGraph:
        nodes: List[ArchitectureNode] = []
        edges: List[ArchitectureEdge] = []

        domain_info = self.domain_engine.discover_domains(config.project_type)
        cloud_val = get_val(config.cloud)
        arch_val = get_val(config.architecture)
        orch_val = get_val(config.orchestration)
        cache_val = get_val(config.cache)
        msg_val = get_val(config.messaging)
        db_val = get_val(config.database)
        comm_val = get_val(config.communication)
        storage_val = get_val(config.storage)

        cloud_prefix = self._get_cloud_prefix(cloud_val)

        # Layer 0: Client & Ingress Gateway
        client_node = ArchitectureNode(
            id="client-layer",
            name="Client Apps (Web / Mobile)",
            technology="React / React Native / PWA",
            category=NodeCategory.CLIENT,
            layer=0,
            status=ValidationStatus.VALID,
            deployment="Edge CDN",
            responsibilities=["User Interface", "Client-side State", "API Requests"],
            reasoning="Multi-platform client interface connecting to backend via secure TLS.",
        )
        nodes.append(client_node)

        gateway_tech = self._get_gateway_tech(cloud_val, arch_val)
        gateway_node = ArchitectureNode(
            id="api-gateway",
            name="API Gateway / Load Balancer",
            technology=gateway_tech,
            category=NodeCategory.GATEWAY,
            layer=0,
            status=ValidationStatus.VALID,
            deployment=f"{cloud_prefix} Ingress Layer",
            communication="HTTPS / WSS",
            responsibilities=["TLS Termination", "Rate Limiting", "Authentication Proxy", "Request Routing"],
            dependencies=["client-layer"],
            reasoning="Unified entrypoint shielding internal services, managing token claims, and enforcing rate limiting.",
        )
        nodes.append(gateway_node)

        edges.append(
            ArchitectureEdge(
                id="edge-client-gateway",
                source="client-layer",
                target="api-gateway",
                type=EdgeType.SYNC,
                label="HTTPS / WSS",
                protocol=ConnectionProtocol.HTTPS,
            )
        )

        # Layer 1: Services / Application Layer
        service_nodes: List[ArchitectureNode] = []

        if arch_val == "rag_ai_pipeline":
            # RAG AI Specialized Architecture
            llm_router = ArchitectureNode(
                id="llm-orchestrator",
                name="LLM Orchestrator & Router",
                technology="FastAPI / LangChain / OpenAI",
                category=NodeCategory.AI_MODEL,
                layer=1,
                status=ValidationStatus.VALID,
                deployment="High-Memory Pod",
                responsibilities=["Model Selection", "Prompt Engineering", "Token Streaming (SSE)", "Agent Function Calls"],
                dependencies=["api-gateway"],
                reasoning="Central orchestrator handling prompt assembly, conversational memory, and LLM completions.",
            )
            nodes.append(llm_router)
            service_nodes.append(llm_router)

            edges.append(
                ArchitectureEdge(
                    id="edge-gw-llm",
                    source="api-gateway",
                    target="llm-orchestrator",
                    type=EdgeType.SYNC,
                    label="SSE / REST",
                    protocol=ConnectionProtocol.REST,
                )
            )

            ingestion_worker = ArchitectureNode(
                id="embedding-worker",
                name="Document Ingestion & Chunking",
                technology="Python / Celery Workers",
                category=NodeCategory.SERVICE,
                layer=1,
                status=ValidationStatus.VALID,
                deployment="Async Worker Pool",
                responsibilities=["PDF/Document Parsing", "Recursive Chunking", "Embedding Model Inference"],
                dependencies=["api-gateway"],
                reasoning="Asynchronously transforms unstructured documents into dense vector representations.",
            )
            nodes.append(ingestion_worker)
            service_nodes.append(ingestion_worker)

            edges.append(
                ArchitectureEdge(
                    id="edge-gw-ingestion",
                    source="api-gateway",
                    target="embedding-worker",
                    type=EdgeType.ASYNC,
                    label="Async Upload",
                    protocol=ConnectionProtocol.REST,
                )
            )

            # Vector Store Node
            vector_tech = "Pinecone Serverless" if db_val == "pinecone" else "Qdrant Vector DB" if db_val == "qdrant" else "PostgreSQL (pgvector)"
            vector_db_node = ArchitectureNode(
                id="vector-database",
                name=f"Vector Datastore ({vector_tech})",
                technology=vector_tech,
                category=NodeCategory.VECTOR_DB,
                layer=3,
                status=ValidationStatus.VALID,
                deployment="Managed Vector Index",
                responsibilities=["HNSW Indexing", "Cosine Similarity Search", "Sub-50ms Vector k-NN Lookups"],
                reasoning="High-performance vector index enabling real-time semantic document retrieval.",
            )
            nodes.append(vector_db_node)

            edges.append(
                ArchitectureEdge(
                    id="edge-llm-vector",
                    source="llm-orchestrator",
                    target="vector-database",
                    type=EdgeType.VECTOR,
                    label="k-NN Semantic Query",
                    protocol=ConnectionProtocol.VECTOR_KNN,
                )
            )
            edges.append(
                ArchitectureEdge(
                    id="edge-ingestion-vector",
                    source="embedding-worker",
                    target="vector-database",
                    type=EdgeType.VECTOR,
                    label="Vector Upserts",
                    protocol=ConnectionProtocol.VECTOR_KNN,
                )
            )

        elif arch_val == "cqrs":
            # CQRS Architecture
            command_svc = ArchitectureNode(
                id="command-service",
                name="Command Handler (Writes)",
                technology="FastAPI / Go (Command Model)",
                category=NodeCategory.SERVICE,
                layer=1,
                status=ValidationStatus.VALID,
                deployment="Transactional Compute",
                responsibilities=["Business Rule Validation", "State Mutations", "Event Emission"],
                dependencies=["api-gateway"],
                reasoning="Processes transactional mutations with strict invariant checks and emits domain events.",
            )
            nodes.append(command_svc)
            service_nodes.append(command_svc)

            query_svc = ArchitectureNode(
                id="query-service",
                name="Query Handler (Reads)",
                technology="Node.js / Go (Query Model)",
                category=NodeCategory.SERVICE,
                layer=1,
                status=ValidationStatus.VALID,
                deployment="Auto-scaling Read Pool",
                responsibilities=["Materialized View Queries", "Denormalized Fast Reads", "Zero-Join APIs"],
                dependencies=["api-gateway"],
                reasoning="Serves high-throughput denormalized read queries without locking write tables.",
            )
            nodes.append(query_svc)
            service_nodes.append(query_svc)

            edges.append(
                ArchitectureEdge(
                    id="edge-gw-cmd",
                    source="api-gateway",
                    target="command-service",
                    type=EdgeType.SYNC,
                    label="Write Commands (POST/PUT)",
                    protocol=ConnectionProtocol.REST,
                )
            )
            edges.append(
                ArchitectureEdge(
                    id="edge-gw-query",
                    source="api-gateway",
                    target="query-service",
                    type=EdgeType.SYNC,
                    label="Read Queries (GET)",
                    protocol=ConnectionProtocol.REST,
                )
            )

        elif arch_val == "edge_computing":
            # Edge Jamstack & Cloudflare Workers
            worker_node = ArchitectureNode(
                id="edge-workers",
                name="Cloudflare Workers (Edge V8)",
                technology="Cloudflare Workers / TypeScript",
                category=NodeCategory.SERVICE,
                layer=1,
                status=ValidationStatus.VALID,
                deployment="Global Edge PoPs (300+ Cities)",
                responsibilities=["Sub-30ms Request Processing", "JWT Verification", "Edge HTML/JSON Rendering"],
                dependencies=["api-gateway"],
                reasoning="Executes serverless computation at global CDN edge locations within single-digit milliseconds of users.",
            )
            nodes.append(worker_node)
            service_nodes.append(worker_node)

            edges.append(
                ArchitectureEdge(
                    id="edge-gw-workers",
                    source="api-gateway",
                    target="edge-workers",
                    type=EdgeType.SYNC,
                    label="Edge Dispatch",
                    protocol=ConnectionProtocol.REST,
                )
            )

        elif arch_val == "federated_graphql":
            # Federated GraphQL / Apollo Router
            router_node = ArchitectureNode(
                id="apollo-router",
                name="Apollo Federation Router",
                technology="Apollo Router (Rust Core)",
                category=NodeCategory.GATEWAY,
                layer=1,
                status=ValidationStatus.VALID,
                deployment="High-Throughput Gateway",
                responsibilities=["Query Plan Execution", "Subgraph Entity Resolution", "Batching & Deduplication"],
                dependencies=["api-gateway"],
                reasoning="High-performance declarative GraphQL gateway routing federated entity queries to subgraphs.",
            )
            nodes.append(router_node)

            for i, d in enumerate(domain_info["all_domains"][:4]):
                subgraph = ArchitectureNode(
                    id=f"subgraph-{d['id']}",
                    name=f"Subgraph: {d['name']}",
                    technology=f"{d['technology']} (GraphQL)",
                    category=NodeCategory.SERVICE,
                    layer=1,
                    status=ValidationStatus.VALID,
                    deployment="Microservice Container",
                    responsibilities=d.get("responsibilities", []),
                    dependencies=["apollo-router"],
                    reasoning=f"Federated GraphQL subgraph encapsulating {d['name']} entity types.",
                )
                nodes.append(subgraph)
                service_nodes.append(subgraph)

                edges.append(
                    ArchitectureEdge(
                        id=f"edge-router-{d['id']}",
                        source="apollo-router",
                        target=f"subgraph-{d['id']}",
                        type=EdgeType.SYNC,
                        label="GraphQL Subquery",
                        protocol=ConnectionProtocol.GRAPHQL,
                    )
                )

        elif arch_val in ["monolith", "modular_monolith", "clean_architecture"]:
            mono_tech = "Modular Monolith (Ports & Adapters)" if arch_val == "clean_architecture" else "FastAPI / Node.js Modular Core"
            mono_node = ArchitectureNode(
                id="core-monolith",
                name=f"{domain_info['name']} Core",
                technology=mono_tech,
                category=NodeCategory.SERVICE,
                layer=1,
                status=ValidationStatus.VALID,
                deployment=f"{cloud_prefix} Container Service",
                responsibilities=[d["name"] for d in domain_info["all_domains"][:5]],
                dependencies=["api-gateway"],
                reasoning="Unified codebase with strict internal boundaries, clean domain interfaces, and low ops footprint.",
            )
            nodes.append(mono_node)
            service_nodes.append(mono_node)

            edges.append(
                ArchitectureEdge(
                    id="edge-gw-monolith",
                    source="api-gateway",
                    target="core-monolith",
                    type=EdgeType.SYNC,
                    label="In-Process / REST",
                    protocol=ConnectionProtocol.REST,
                )
            )

        elif arch_val == "serverless":
            for i, d in enumerate(domain_info["all_domains"][:4]):
                fn_tech = "AWS Lambda" if cloud_val == "aws" else "Google Cloud Functions" if cloud_val == "gcp" else "Azure Functions"
                svc = ArchitectureNode(
                    id=f"fn-{d['id']}",
                    name=f"Function: {d['name']}",
                    technology=fn_tech,
                    category=NodeCategory.SERVICE,
                    layer=1,
                    status=ValidationStatus.VALID,
                    deployment="Serverless FaaS",
                    responsibilities=d.get("responsibilities", []),
                    dependencies=["api-gateway"],
                    reasoning="Stateless serverless function with instant on-demand auto-scaling.",
                )
                nodes.append(svc)
                service_nodes.append(svc)

                edges.append(
                    ArchitectureEdge(
                        id=f"edge-gw-fn-{d['id']}",
                        source="api-gateway",
                        target=f"fn-{d['id']}",
                        type=EdgeType.SYNC,
                        label="HTTP Event",
                        protocol=ConnectionProtocol.REST,
                    )
                )

        else:
            # Microservices, Service Mesh, Event-Driven, Multi-Region
            k8s_tech = "Istio Service Mesh on EKS" if arch_val == "service_mesh" else "Multi-Region Active-Active Mesh" if arch_val == "multi_region" else "Amazon EKS" if cloud_val == "aws" else "Google GKE" if cloud_val == "gcp" else "Azure AKS"
            
            # ONLY add cluster orchestrator node if user explicitly configured Kubernetes or Service Mesh
            if orch_val in ["eks", "gke", "aks", "kubernetes"] or arch_val == "service_mesh":
                orchestrator_node = ArchitectureNode(
                    id=f"cluster-{orch_val}",
                    name=f"Cluster Orchestration ({k8s_tech})",
                    technology=f"{k8s_tech} + Docker",
                    category=NodeCategory.KUBERNETES,
                    layer=1,
                    status=ValidationStatus.VALID,
                    deployment="Multi-AZ Managed Cluster",
                    responsibilities=["Service Discovery", "Horizontal Pod Auto-scaling", "Health Probes", "Rolling Updates", "mTLS Zero-Trust"],
                    reasoning="Resilient container orchestration platform managing microservice lifecycles.",
                )
                nodes.append(orchestrator_node)

            for i, d in enumerate(domain_info["all_domains"][:5]):
                if orch_val in ["eks", "gke", "aks", "kubernetes"] or arch_val == "service_mesh":
                    svc_deployment = f"{k8s_tech} Pod"
                elif orch_val == "docker_compose":
                    svc_deployment = "Docker Compose Container"
                elif orch_val in ["ecs", "cloud_run", "container_apps"]:
                    svc_deployment = f"{cloud_prefix} {orch_val.replace('_', ' ').title()}"
                else:
                    svc_deployment = f"{cloud_prefix} Standalone Container Task"

                d_cat = d.get("category", "core")
                if d_cat == "auth":
                    node_cat = NodeCategory.AUTH
                    node_layer = 1
                elif d_cat == "gateway":
                    node_cat = NodeCategory.GATEWAY
                    node_layer = 1
                elif d_cat == "ai_model":
                    node_cat = NodeCategory.AI_MODEL
                    node_layer = 1
                elif d_cat == "vector_db":
                    node_cat = NodeCategory.VECTOR_DB
                    node_layer = 3
                elif d_cat == "database":
                    node_cat = NodeCategory.DATABASE
                    node_layer = 3
                else:
                    node_cat = NodeCategory.SERVICE
                    node_layer = 1

                svc = ArchitectureNode(
                    id=d["id"],
                    name=d["name"],
                    technology=f"{d['technology']} / Container" if node_cat == NodeCategory.SERVICE else d["technology"],
                    category=node_cat,
                    layer=node_layer,
                    status=ValidationStatus.VALID,
                    deployment=svc_deployment if node_layer == 1 else "Managed Datastore Tier",
                    communication=comm_val.upper(),
                    responsibilities=d.get("responsibilities", []),
                    dependencies=["api-gateway"] if node_layer == 1 else [],
                    reasoning=f"Autonomous component encapsulating the {d['name']} bounded context.",
                )
                nodes.append(svc)
                if node_cat in [NodeCategory.SERVICE, NodeCategory.AUTH, NodeCategory.AI_MODEL]:
                    service_nodes.append(svc)

                if node_layer == 1:
                    edges.append(
                        ArchitectureEdge(
                            id=f"edge-gw-{d['id']}",
                            source="api-gateway",
                            target=d["id"],
                            type=EdgeType.SYNC,
                            label=comm_val.upper(),
                            protocol=ConnectionProtocol.REST if comm_val == "rest" else ConnectionProtocol.GRPC if comm_val == "grpc" else ConnectionProtocol.WSS,
                        )
                    )

        # Layer 2: Cache & Messaging Layer
        if cache_val in ["redis", "dragonfly", "cloudflare_kv"]:
            cache_tech = "Dragonfly In-Memory DB" if cache_val == "dragonfly" else "Cloudflare Workers KV" if cache_val == "cloudflare_kv" else "Redis In-Memory Cluster"
            cache_node = ArchitectureNode(
                id="cache-layer",
                name=f"In-Memory Cache ({cache_tech})",
                technology=cache_tech,
                category=NodeCategory.CACHE,
                layer=2,
                status=ValidationStatus.VALID,
                deployment="Clustered Cache Tier",
                responsibilities=["Hot Query Caching", "Rate Limiting", "Session Tokens", "Sub-Millisecond Read Latency"],
                reasoning="High-speed cache offloading up to 90% of read traffic from the persistent database tier.",
            )
            nodes.append(cache_node)

            for svc in service_nodes[:2]:
                edges.append(
                    ArchitectureEdge(
                        id=f"edge-{svc.id}-cache",
                        source=svc.id,
                        target="cache-layer",
                        type=EdgeType.CACHE,
                        label="RESP / Cache Lookups",
                        protocol=ConnectionProtocol.REDIS_RESP,
                    )
                )

        if msg_val in ["kafka", "redpanda", "nats", "pulsar", "rabbitmq", "aws_sqs", "google_pubsub", "azure_service_bus"]:
            msg_tech = "Redpanda Streaming" if msg_val == "redpanda" else "NATS JetStream" if msg_val == "nats" else "Apache Pulsar" if msg_val == "pulsar" else "Apache Kafka / Amazon MSK" if msg_val == "kafka" else "Amazon SQS & SNS" if msg_val == "aws_sqs" else "Google Cloud Pub/Sub" if msg_val == "google_pubsub" else "RabbitMQ Cluster"
            msg_node = ArchitectureNode(
                id="message-broker",
                name=f"Event Broker ({msg_tech})",
                technology=msg_tech,
                category=NodeCategory.QUEUE,
                layer=2,
                status=ValidationStatus.VALID,
                deployment="Distributed Streaming Bus",
                responsibilities=["Asynchronous Pub/Sub", "Event Sourcing", "Traffic Spike Buffering", "Dead Letter Queues"],
                reasoning="Decouples producer and consumer services, enabling eventual consistency and asynchronous event logging.",
            )
            nodes.append(msg_node)

            for svc in service_nodes[:3]:
                edges.append(
                    ArchitectureEdge(
                        id=f"edge-{svc.id}-broker",
                        source=svc.id,
                        target="message-broker",
                        type=EdgeType.EVENT,
                        label="Pub / Sub Events",
                        protocol=ConnectionProtocol.KAFKA if msg_val in ["kafka", "redpanda"] else ConnectionProtocol.NATS if msg_val == "nats" else ConnectionProtocol.AMQP,
                    )
                )

        # Layer 3: Database & Persistence Layer
        # Check if a database node was already created (e.g. from domain templates)
        existing_db_node = next((n for n in nodes if n.category == NodeCategory.DATABASE), None)
        
        if not existing_db_node:
            db_tech = self._get_db_tech_name(db_val, cloud_val)
            primary_db = ArchitectureNode(
                id="primary-db",
                name=f"Primary Database ({db_tech})",
                technology=db_tech,
                category=NodeCategory.DATABASE,
                layer=3,
                status=ValidationStatus.VALID,
                deployment=f"{cloud_prefix} Managed Database (Multi-AZ)",
                responsibilities=["ACID Transactional Persistence", "Read-Replicas", "Automated Daily Backups", "Point-in-Time Recovery"],
                reasoning="System of record for domain data with automated replication and high durability.",
            )
            nodes.append(primary_db)
            db_target_id = "primary-db"
            db_label = "SQL / Pool" if any(x in db_tech for x in ["PostgreSQL", "MySQL", "CockroachDB", "ClickHouse"]) else "Document Query"
        else:
            db_target_id = existing_db_node.id
            db_label = "SQL / Pool" if any(x in existing_db_node.technology for x in ["PostgreSQL", "MySQL", "CockroachDB", "ClickHouse"]) else "Data Query"

        for svc in service_nodes:
            if svc.id != "embedding-worker" and svc.id != db_target_id:
                edges.append(
                    ArchitectureEdge(
                        id=f"edge-{svc.id}-db",
                        source=svc.id,
                        target=db_target_id,
                        type=EdgeType.DATABASE,
                        label=db_label,
                        protocol=ConnectionProtocol.SQL,
                    )
                )

        # Storage Layer
        if storage_val in ["s3", "google_cloud_storage", "azure_blob", "cloudflare_r2"]:
            storage_tech = "Cloudflare R2" if storage_val == "cloudflare_r2" else "Amazon S3" if storage_val == "s3" else "Google Cloud Storage" if storage_val == "google_cloud_storage" else "Azure Blob Storage"
            storage_node = ArchitectureNode(
                id="object-storage",
                name=f"Object Storage ({storage_tech})",
                technology=storage_tech,
                category=NodeCategory.STORAGE,
                layer=3,
                status=ValidationStatus.VALID,
                deployment="High Durability Blob Store",
                responsibilities=["Media Uploads", "PDF Documents", "Raw Assets", "Encrypted Backups"],
                reasoning="Serverless object storage providing 99.999999999% durability and direct presigned uploads.",
            )
            nodes.append(storage_node)

            edges.append(
                ArchitectureEdge(
                    id="edge-service-storage",
                    source=service_nodes[0].id if service_nodes else "api-gateway",
                    target="object-storage",
                    type=EdgeType.STORAGE,
                    label="Presigned S3 API",
                    protocol=ConnectionProtocol.S3_API,
                )
            )

        return ArchitectureGraph(nodes=nodes, edges=edges)

    def _get_cloud_prefix(self, cloud: str) -> str:
        if cloud == "aws":
            return "AWS"
        elif cloud == "gcp":
            return "GCP"
        elif cloud == "azure":
            return "Azure"
        elif cloud == "cloudflare":
            return "Cloudflare"
        return "Cloud"

    def _get_gateway_tech(self, cloud: str, arch: str) -> str:
        if arch == "edge_computing" or cloud == "cloudflare":
            return "Cloudflare API Gateway & Edge CDN"
        if cloud == "aws":
            return "AWS API Gateway / ALB"
        if cloud == "gcp":
            return "Google Cloud API Gateway"
        if cloud == "azure":
            return "Azure API Management"
        return "Kong / Envoy API Gateway"

    def _get_db_tech_name(self, db: str, cloud: str) -> str:
        if db == "clickhouse":
            return "ClickHouse Cloud (OLAP Telemetry)"
        elif db == "pinecone":
            return "Pinecone Serverless Vector DB"
        elif db == "pgvector":
            return "PostgreSQL (with pgvector Index)"
        elif db == "cockroachdb":
            return "CockroachDB (Multi-Region Distributed SQL)"
        elif db == "scylladb":
            return "ScyllaDB (Sub-Millisecond NoSQL)"
        elif db == "neo4j":
            return "Neo4j AuraDB (Graph Database)"
        elif db == "turso":
            return "Turso / LibSQL (Distributed Edge SQLite)"
        elif db == "supabase":
            return "Supabase PostgreSQL (Realtime & RLS)"
        elif db == "mongodb":
            return "MongoDB Atlas (Multi-Region Cluster)"
        elif db == "dynamodb":
            return "Amazon DynamoDB (Global Tables)"
        elif db == "cassandra":
            return "Apache Cassandra / Amazon Keyspaces"
        elif db == "mysql":
            return "Amazon RDS MySQL" if cloud == "aws" else "Google Cloud SQL MySQL"
        return "Amazon RDS PostgreSQL" if cloud == "aws" else "Google Cloud SQL PostgreSQL" if cloud == "gcp" else "Azure Database for PostgreSQL"
