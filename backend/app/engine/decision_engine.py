from typing import List, Any
from ..domain.enums import (
    ArchitectureStyle,
    CloudProvider,
    DatabaseType,
    CacheType,
    MessagingType,
    CommunicationType,
    ScaleLevel,
)
from ..domain.models import (
    ProjectConfig,
    ArchitectureDecision,
    ArchitecturalDecisionRecord,
)

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class DecisionEngine:
    def generate_decisions(self, config: ProjectConfig) -> List[ArchitectureDecision]:
        decisions: List[ArchitectureDecision] = []

        arch_val = get_val(config.architecture)
        scale_val = get_val(config.scale)
        db_val = get_val(config.database)
        cache_val = get_val(config.cache)
        msg_val = get_val(config.messaging)
        comm_val = get_val(config.communication)

        # Style decisions
        if arch_val == "rag_ai_pipeline":
            decisions.append(
                ArchitectureDecision(
                    decision="Implement RAG AI Vector Architecture",
                    reason="Decouples dense vector embeddings from transactional data to deliver sub-50ms semantic search with LLM reasoning.",
                )
            )
        elif arch_val == "cqrs":
            decisions.append(
                ArchitectureDecision(
                    decision="Adopt CQRS (Command Query Responsibility Segregation)",
                    reason="Separates transactional command writes from high-throughput materialized read views for optimal database performance.",
                )
            )
        elif arch_val == "clean_architecture":
            decisions.append(
                ArchitectureDecision(
                    decision="Enforce Clean / Hexagonal Ports & Adapters Architecture",
                    reason="Isolates core business domain entities from databases, frameworks, and cloud primitives for 100% testability.",
                )
            )
        elif arch_val == "edge_computing":
            decisions.append(
                ArchitectureDecision(
                    decision="Deploy Edge-Native Jamstack & Cloudflare Workers",
                    reason="Executes computation and KV caching at global CDN edge locations within 30ms of all end-users.",
                )
            )
        elif arch_val == "microservices":
            decisions.append(
                ArchitectureDecision(
                    decision="Adopt Microservices Architecture",
                    reason=f"Decoupled autonomous services provide horizontal scale and team autonomy for {scale_val} target users.",
                )
            )
        elif arch_val == "modular_monolith":
            decisions.append(
                ArchitectureDecision(
                    decision="Adopt Modular Monolith Pattern",
                    reason="Maintains strict domain boundaries within a single deployable artifact to optimize developer velocity and operational simplicity.",
                )
            )
        elif arch_val == "event_driven":
            decisions.append(
                ArchitectureDecision(
                    decision="Implement Event-Driven Architecture with Event Sourcing",
                    reason="Decouples high-throughput domain workflows and enables asynchronous auditing, replayability, and resilience.",
                )
            )

        # Database decisions
        if db_val in ["pinecone", "pgvector", "qdrant"]:
            decisions.append(
                ArchitectureDecision(
                    decision=f"Deploy {db_val.upper()} Vector Index",
                    reason="Enables real-time cosine similarity search over high-dimensional vector embeddings with metadata payload filtering.",
                )
            )
        elif db_val == "clickhouse":
            decisions.append(
                ArchitectureDecision(
                    decision="Deploy ClickHouse Columnar OLAP Datastore",
                    reason="Processes hundreds of millions of time-series telemetry events per second with real-time aggregate reporting.",
                )
            )
        elif db_val == "cockroachdb":
            decisions.append(
                ArchitectureDecision(
                    decision="Deploy CockroachDB Multi-Region Distributed SQL",
                    reason="Guarantees active-active survivability and ACID consistency across multiple cloud data centers.",
                )
            )
        elif db_val == "postgresql":
            decisions.append(
                ArchitectureDecision(
                    decision="Select PostgreSQL as Primary Relational Datastore",
                    reason="Guarantees ACID transactions, robust foreign key constraints, and JSONB document flexibility for transactional integrity.",
                )
            )

        # Cache decisions
        if cache_val == "dragonfly":
            decisions.append(
                ArchitectureDecision(
                    decision="Deploy Dragonfly High-Throughput In-Memory Datastore",
                    reason="Multi-threaded architecture delivers 25x higher throughput and lower memory footprint compared to classic Redis.",
                )
            )
        elif cache_val == "redis":
            decisions.append(
                ArchitectureDecision(
                    decision="Deploy Redis In-Memory Cache & Session Store",
                    reason="Offloads read-heavy queries from the primary database, enforces API rate limits, and accelerates session validation.",
                )
            )

        # Messaging decisions
        if msg_val == "redpanda":
            decisions.append(
                ArchitectureDecision(
                    decision="Implement Redpanda Streaming (C++ Kafka API)",
                    reason="Eliminates JVM garbage collection pauses, reducing tail latencies by 10x with zero zookeeper dependencies.",
                )
            )
        elif msg_val == "nats":
            decisions.append(
                ArchitectureDecision(
                    decision="Deploy NATS JetStream Lightweight Pub/Sub",
                    reason="Sub-millisecond pub/sub and distributed KV state synchronization with minimal resource overhead.",
                )
            )
        elif msg_val == "kafka":
            decisions.append(
                ArchitectureDecision(
                    decision="Implement Apache Kafka Distributed Event Streaming",
                    reason="Handles hundreds of thousands of events per second with persistent partition commit logs and consumer group replayability.",
                )
            )

        return decisions

    def generate_adrs(self, config: ProjectConfig) -> List[ArchitecturalDecisionRecord]:
        adrs: List[ArchitecturalDecisionRecord] = []

        arch_val = get_val(config.architecture)
        scale_val = get_val(config.scale)
        traffic_val = get_val(config.traffic)
        project_val = get_val(config.project_type)
        db_val = get_val(config.database)
        cloud_val = get_val(config.cloud)

        # ADR 001: Architecture Topology
        adrs.append(
            ArchitecturalDecisionRecord(
                id="ADR-001",
                title=f"Selection of {arch_val.replace('_', ' ').title()} Topology",
                context=f"The system must handle {scale_val} users with {traffic_val} traffic characteristics for {project_val} domain.",
                decision=f"Adopt {arch_val.replace('_', ' ').title()}.",
                alternatives_considered=["Modular Monolith", "Microservices", "Serverless", "Event-Driven", "RAG AI Pipeline", "CQRS"],
                rationale=f"Selected topology matches the domain complexity of {project_val} and fulfills stated system priorities.",
                tradeoffs=[
                    "Higher initial infrastructure configuration in exchange for long-term scalability and independence.",
                    "Requirement for centralized distributed tracing and observability.",
                ],
                consequences_positive=["Horizontal scalability per bounded context", "Targeted resource allocation", "Decoupled failure domains"],
                consequences_negative=["Distributed network serialization overhead"],
                confidence=0.96,
            )
        )

        # ADR 002: Primary Database Strategy
        adrs.append(
            ArchitecturalDecisionRecord(
                id="ADR-002",
                title=f"Selection of {db_val.upper()} Datastore Strategy",
                context=f"Data persistence for {project_val} domain requiring high availability and durability SLAs.",
                decision=f"Deploy {db_val.upper()} on {cloud_val.upper()} infrastructure.",
                alternatives_considered=["PostgreSQL", "ClickHouse", "Pinecone", "MongoDB", "DynamoDB", "CockroachDB"],
                rationale="Provides the optimal blend of query indexing, transaction consistency, and cloud automated scaling.",
                tradeoffs=["Schema migrations and index maintenance require automated CI/CD pipeline gating."],
                consequences_positive=["High throughput data access", "Automated replica failover", "Cloud managed backups"],
                consequences_negative=["Connection pool limits require proxy pooling at high scale"],
                confidence=0.94,
            )
        )

        return adrs
