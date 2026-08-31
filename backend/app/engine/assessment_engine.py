from typing import Dict, Any, List, Optional
from ..domain.enums import (
    ArchitectureStyle,
    CloudProvider,
    DatabaseType,
    DatabaseStrategy,
    Containerization,
    Orchestration,
    CommunicationType,
    CacheType,
    MessagingType,
    AuthType,
    StorageType,
    PriorityKey,
    ScaleLevel,
    TrafficLevel,
)
from ..domain.models import (
    ProjectConfig,
    ArchitectureGraph,
    ValidationResult,
    CategoryAssessment,
    ArchitectureAssessment,
    RiskFinding,
)

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class AssessmentEngine:
    """
    Evidence-Based Architecture Assessment Engine.
    Evaluates concrete structural evidence from topology, technologies,
    protocols, infrastructure, risks, and user requirements.
    Never invents evidence or uses arbitrary subjective scores.
    """

    def assess_architecture(
        self,
        config: ProjectConfig,
        graph: ArchitectureGraph,
        validation: Optional[ValidationResult] = None,
        risks: Optional[List[RiskFinding]] = None,
    ) -> ArchitectureAssessment:
        arch_val = get_val(config.architecture)
        cloud_val = get_val(config.cloud)
        db_val = get_val(config.database)
        db_strategy = get_val(config.database_strategy)
        cache_val = get_val(config.cache)
        msg_val = get_val(config.messaging)
        auth_val = get_val(config.auth)
        orch_val = get_val(config.orchestration)
        comm_val = get_val(config.communication)
        scale_val = get_val(config.scale)
        traffic_val = get_val(config.traffic)
        storage_val = get_val(config.storage)
        priorities_val = [get_val(p) for p in config.priorities]

        node_names = [n.name for n in graph.nodes]
        node_ids = [n.id for n in graph.nodes]
        node_techs = [n.technology for n in graph.nodes]

        categories: Dict[str, CategoryAssessment] = {}

        # ---------------------------------------------------------------------
        # 1. SCALABILITY ASSESSMENT
        # ---------------------------------------------------------------------
        scalability_pos: List[str] = []
        scalability_concerns: List[str] = []
        scalability_components: List[str] = []

        if arch_val in ["microservices", "service_mesh", "rag_ai_pipeline"]:
            scalability_pos.append(f"Microservices topology allows independent horizontal scaling per bounded context.")
            scalability_components.append("Microservices")
        elif arch_val == "event_driven":
            scalability_pos.append("Event-Driven architecture decouples producers and consumers for elastic asynchronous scaling.")
            scalability_components.append("Event Streaming")
        elif arch_val == "serverless":
            scalability_pos.append("Serverless FaaS provides instant on-demand autoscaling per request.")
            scalability_components.append("Serverless Compute")
        elif arch_val == "edge_computing":
            scalability_pos.append("Edge compute workers scale automatically across 300+ global points of presence.")
            scalability_components.append("Edge Workers")

        if orch_val in ["eks", "gke", "aks", "kubernetes"]:
            scalability_pos.append(f"Kubernetes ({orch_val.upper()}) supports Horizontal Pod Autoscaling (HPA) and multi-AZ node scaling.")
            scalability_components.append(orch_val.upper())
        elif orch_val in ["ecs", "cloud_run", "container_apps"]:
            scalability_pos.append(f"Managed container runtime ({orch_val.replace('_', ' ').title()}) automatically scales container tasks on demand.")
            scalability_components.append(orch_val.replace('_', ' ').title())

        if cache_val in ["redis", "dragonfly", "cloudflare_kv"]:
            scalability_pos.append(f"{cache_val.upper()} in-memory caching tier absorbs read spikes and offloads primary database.")
            scalability_components.append(cache_val.upper())

        if msg_val in ["kafka", "redpanda", "nats", "pulsar"]:
            scalability_pos.append(f"{msg_val.upper()} distributed partitions buffer high-throughput ingestion spikes.")
            scalability_components.append(msg_val.upper())

        if db_strategy in ["database_per_service", "cqrs_read_write_split"]:
            scalability_pos.append(f"Database strategy ({db_strategy.replace('_', ' ').title()}) isolates transactional workloads.")
            scalability_components.append(db_val.upper())
        elif db_strategy == "shared" and arch_val in ["microservices", "event_driven"] and scale_val in ["100K-1M", "1M+"]:
            scalability_concerns.append("Shared database across multiple high-traffic microservices creates connection pool exhaustion and lock contention.")
            scalability_components.append(db_val.upper())

        if arch_val == "monolith" and scale_val in ["100K-1M", "1M+"]:
            scalability_concerns.append(f"Monolithic deployment creates single-node vertical compute bottlenecks at {scale_val} scale.")

        if cache_val in ["none", "auto"] and scale_val in ["100K-1M", "1M+"]:
            scalability_concerns.append("Absence of dedicated in-memory caching will force all read queries to hit persistent disk datastores.")

        # Determine level & reason
        if not scalability_pos and not scalability_concerns:
            scal_level = "Insufficient Information"
            scal_reason = "No compute orchestrator, caching layer, or database scaling strategy was specified."
        elif len(scalability_concerns) > len(scalability_pos):
            scal_level = "Concerning"
            scal_reason = f"High concurrency bottlenecks identified in datastore and compute layers for {scale_val} scale."
        elif len(scalability_pos) >= 3 and not scalability_concerns:
            scal_level = "Optimal"
            scal_reason = f"Decoupled compute, clustered caching, and partitioned messaging support seamless horizontal scaling for {scale_val} users."
        elif len(scalability_pos) >= 2:
            scal_level = "Strong"
            scal_reason = f"The architecture supports horizontal scaling, with {'minimal' if not scalability_concerns else 'some'} structural bottlenecks."
        else:
            scal_level = "Moderate"
            scal_reason = "Basic scaling capability present, but requires caching and database read replicas under peak loads."

        categories["scalability"] = CategoryAssessment(
            category="scalability",
            label="Scalability",
            level=scal_level,
            positive_evidence=scalability_pos,
            concerns=scalability_concerns,
            reason=scal_reason,
            related_components=list(set(scalability_components)),
        )

        # ---------------------------------------------------------------------
        # 2. PERFORMANCE ASSESSMENT
        # ---------------------------------------------------------------------
        perf_pos: List[str] = []
        perf_concerns: List[str] = []
        perf_components: List[str] = []

        if cache_val in ["redis", "dragonfly", "cloudflare_kv"]:
            perf_pos.append(f"{cache_val.upper()} provides sub-millisecond in-memory read latency.")
            perf_components.append(cache_val.upper())

        if comm_val == "grpc":
            perf_pos.append("gRPC HTTP/2 binary Protocol Buffers eliminate JSON serialization overhead.")
            perf_components.append("gRPC")
        elif comm_val == "events":
            perf_pos.append("Asynchronous event streaming eliminates blocking HTTP request-response overhead.")
            perf_components.append("Event Streaming")

        if db_val == "clickhouse":
            perf_pos.append("ClickHouse columnar engine executes analytical aggregations 100x faster than relational OLTP.")
            perf_components.append("ClickHouse")
        elif db_val in ["pinecone", "pgvector", "qdrant"]:
            perf_pos.append("Vector index provides sub-50ms k-NN semantic search lookups.")
            perf_components.append(db_val.upper())

        if arch_val == "edge_computing":
            perf_pos.append("Edge CDN termination executes business logic close to end-users, minimizing round-trip times (RTT).")
            perf_components.append("Edge CDN")

        if traffic_val in ["very_high", "unpredictable"] and cache_val in ["none", "auto"]:
            perf_concerns.append(f"Uncached database under {traffic_val} traffic will experience disk I/O latency spikes.")

        if comm_val == "rest" and arch_val == "microservices" and len(graph.nodes) > 6:
            perf_concerns.append("Deep synchronous REST call chains introduce cumulative network latency.")

        if not perf_pos and not perf_concerns:
            perf_level = "Insufficient Information"
            perf_reason = "No transport protocols, caching layers, or database query engines were specified."
        elif len(perf_pos) >= 3 and not perf_concerns:
            perf_level = "Optimal"
            perf_reason = "In-memory caching, binary/event transport, and edge termination deliver sub-50ms latency profiles."
        elif len(perf_pos) >= 1 and not perf_concerns:
            perf_level = "Strong"
            perf_reason = "Dedicated caching and optimized datastores meet target performance SLAs."
        elif perf_concerns:
            perf_level = "Moderate"
            perf_reason = "Performance is adequate for standard workloads, but synchronous hops and unindexed queries may bottleneck under peak traffic."
        else:
            perf_level = "Low"
            perf_reason = "Lack of caching and high I/O overhead will degrade response latency."

        categories["performance"] = CategoryAssessment(
            category="performance",
            label="Performance",
            level=perf_level,
            positive_evidence=perf_pos,
            concerns=perf_concerns,
            reason=perf_reason,
            related_components=list(set(perf_components)),
        )

        # ---------------------------------------------------------------------
        # 3. SECURITY ASSESSMENT
        # ---------------------------------------------------------------------
        sec_pos: List[str] = []
        sec_concerns: List[str] = []
        sec_components: List[str] = []

        if auth_val in ["jwt", "oauth2", "clerk", "supabase_auth", "aws_cognito", "keycloak", "openid_connect"]:
            sec_pos.append(f"Cryptographically verified token authentication ({auth_val.upper()}) protects all ingress routes.")
            sec_components.append(auth_val.upper())

        if any(n.category == "gateway" or "gateway" in n.id for n in graph.nodes):
            sec_pos.append("API Gateway enforces centralized TLS termination, rate-limiting, and request sanitization.")
            sec_components.append("API Gateway")

        if arch_val == "service_mesh":
            sec_pos.append("Istio / Envoy Service Mesh enforces zero-trust mutual TLS (mTLS) between all pods.")
            sec_components.append("Service Mesh (mTLS)")

        if cloud_val in ["aws", "gcp", "azure"]:
            sec_pos.append(f"{cloud_val.upper()} VPC private subnets isolate database and worker pods from public internet.")
            sec_components.append(f"{cloud_val.upper()} VPC")

        # Explicit check for insufficient security information
        if auth_val in ["none", "auto"] and arch_val != "service_mesh":
            sec_concerns.append("No authentication or authorization gateway is configured.")

        if auth_val in ["none", "auto"] and not sec_pos:
            sec_level = "Insufficient Information"
            sec_reason = "No authentication, authorization, network isolation, or encryption strategy was specified."
        elif auth_val in ["none", "auto"]:
            sec_level = "Concerning"
            sec_reason = "Endpoints are exposed without an authenticated token gateway or authorization boundaries."
        elif len(sec_pos) >= 3 and not sec_concerns:
            sec_level = "Optimal"
            sec_reason = "Layered defense with token authentication, API Gateway rate limits, and private VPC isolation."
        elif len(sec_pos) >= 1:
            sec_level = "Strong"
            sec_reason = f"Verified {auth_val.upper()} authentication and perimeter gateway shielding internal services."
        else:
            sec_level = "Moderate"
            sec_reason = "Basic authentication present, but missing zero-trust network policies."

        categories["security"] = CategoryAssessment(
            category="security",
            label="Security",
            level=sec_level,
            positive_evidence=sec_pos,
            concerns=sec_concerns,
            reason=sec_reason,
            related_components=list(set(sec_components)),
        )

        # ---------------------------------------------------------------------
        # 4. MAINTAINABILITY ASSESSMENT
        # ---------------------------------------------------------------------
        maint_pos: List[str] = []
        maint_concerns: List[str] = []
        maint_components: List[str] = []

        if arch_val == "clean_architecture":
            maint_pos.append("Clean / Hexagonal architecture isolates business domain entities from external frameworks and databases.")
            maint_components.append("Ports & Adapters")
        elif arch_val == "modular_monolith":
            maint_pos.append("Modular Monolith enforces strict module boundaries with single deployable artifact simplicity.")
            maint_components.append("Modular Monolith")
        elif arch_val == "microservices":
            maint_pos.append("Independent service repositories allow autonomous team feature development and testing.")
            maint_components.append("Microservices")

        if config.containerization == Containerization.DOCKER:
            maint_pos.append("Standardized OCI Docker containerization ensures identical local, staging, and production environments.")
            maint_components.append("Docker")

        if arch_val == "microservices" and len(graph.nodes) > 7:
            maint_concerns.append("Distributed microservices require centralized OpenTelemetry tracing, log aggregation, and contract testing.")

        if not maint_pos and not maint_concerns:
            maint_level = "Insufficient Information"
            maint_reason = "No codebase modularity, domain modeling, or containerization strategy was specified."
        elif len(maint_pos) >= 2 and not maint_concerns:
            maint_level = "Optimal"
            maint_reason = "Strict domain boundaries and standardized container packaging maximize developer velocity and testability."
        elif len(maint_pos) >= 1:
            maint_level = "Strong"
            maint_reason = "Modular architecture enables clean separation of concerns and maintainable codebases."
        else:
            maint_level = "Moderate"
            maint_reason = "Manageable architecture, with standard operational maintenance requirements."

        categories["maintainability"] = CategoryAssessment(
            category="maintainability",
            label="Maintainability",
            level=maint_level,
            positive_evidence=maint_pos,
            concerns=maint_concerns,
            reason=maint_reason,
            related_components=list(set(maint_components)),
        )

        # ---------------------------------------------------------------------
        # 5. COST EFFICIENCY ASSESSMENT
        # ---------------------------------------------------------------------
        cost_pos: List[str] = []
        cost_concerns: List[str] = []
        cost_components: List[str] = []

        if arch_val == "serverless":
            cost_pos.append("Serverless compute scales to zero, incurring zero infrastructure costs during idle periods.")
            cost_components.append("Serverless FaaS")
        elif arch_val in ["modular_monolith", "monolith"]:
            cost_pos.append("Single container instance footprint minimizes cloud baseline virtual machine spend.")
            cost_components.append("Shared Compute")
        elif orch_val in ["cloud_run", "container_apps", "cloudflare_workers"]:
            cost_pos.append(f"Serverless container/edge runtime ({orch_val.replace('_', ' ').title()}) eliminates persistent idle node costs.")
            cost_components.append(orch_val.replace('_', ' ').title())

        if storage_val == StorageType.CLOUDFLARE_R2:
            cost_pos.append("Cloudflare R2 provides zero-egress bandwidth fees for media assets.")
            cost_components.append("Cloudflare R2")

        if orch_val in ["eks", "gke", "aks", "kubernetes"] and scale_val in ["<1K", "1K-10K"]:
            cost_concerns.append(f"Managed Kubernetes cluster control plane and multi-AZ nodes incur ~$100+/mo baseline costs for low {scale_val} scale.")
            cost_components.append(orch_val.upper())

        if msg_val == "kafka" and scale_val in ["<1K", "1K-10K"]:
            cost_concerns.append("Dedicated Apache Kafka broker cluster is over-provisioned for low message throughput.")
            cost_components.append("Apache Kafka")

        if not cost_pos and not cost_concerns:
            cost_level = "Insufficient Information"
            cost_reason = "No hosting tiers, cluster sizes, or storage providers were specified."
        elif cost_concerns and len(cost_concerns) >= len(cost_pos):
            cost_level = "Concerning"
            cost_reason = "Infrastructure choices (e.g. multi-AZ Kubernetes/Kafka) are over-provisioned for current scale, driving high baseline costs."
        elif len(cost_pos) >= 2 and not cost_concerns:
            cost_level = "Optimal"
            cost_reason = "Lean serverless compute and auto-scaling tiers keep monthly cloud bills proportional to active demand."
        elif len(cost_pos) >= 1:
            cost_level = "Strong"
            cost_reason = "Balanced resource allocation aligned with workload requirements."
        else:
            cost_level = "Moderate"
            cost_reason = "Standard cloud pricing profile with predictable fixed monthly infrastructure costs."

        categories["cost"] = CategoryAssessment(
            category="cost",
            label="Cost Efficiency",
            level=cost_level,
            positive_evidence=cost_pos,
            concerns=cost_concerns,
            reason=cost_reason,
            related_components=list(set(cost_components)),
        )

        # ---------------------------------------------------------------------
        # 6. OPERATIONAL COMPLEXITY ASSESSMENT
        # ---------------------------------------------------------------------
        comp_pos: List[str] = []
        comp_concerns: List[str] = []
        comp_components: List[str] = []

        if arch_val in ["modular_monolith", "monolith"]:
            comp_pos.append("Single deployment pipeline, unified debugging, and zero distributed transaction overhead.")
            comp_components.append("Monolith")
        elif arch_val == "serverless":
            comp_pos.append("Managed serverless eliminates server provisioning, OS patching, and cluster maintenance.")
            comp_components.append("Serverless")

        if arch_val in ["service_mesh", "cqrs", "multi_region"]:
            comp_concerns.append(f"{arch_val.replace('_', ' ').title()} introduces significant operational complexity (sidecar proxies, eventual consistency, and multi-region replication).")
            comp_components.append(arch_val.replace('_', ' ').title())

        if orch_val in ["eks", "gke", "aks", "kubernetes"]:
            comp_concerns.append("Kubernetes requires Helm charts, ingress controllers, RBAC configs, and cluster upgrade maintenance.")
            comp_components.append("Kubernetes")

        if not comp_pos and not comp_concerns:
            comp_level = "Insufficient Information"
            comp_reason = "No deployment pipelines, orchestration runtime, or architectural style specified."
        elif comp_concerns and len(comp_concerns) >= 2:
            comp_level = "Concerning"
            comp_reason = "High operational overhead requiring specialized DevOps and distributed observability tooling."
        elif comp_pos and not comp_concerns:
            comp_level = "Optimal"
            comp_reason = "Minimal operational overhead with straightforward single-pipeline deployment."
        elif len(comp_pos) >= len(comp_concerns):
            comp_level = "Strong"
            comp_reason = "Manageable operational complexity with standardized cloud primitives."
        else:
            comp_level = "Moderate"
            comp_reason = "Standard operational profile for modern microservice architectures."

        categories["complexity"] = CategoryAssessment(
            category="complexity",
            label="Operational Complexity",
            level=comp_level,
            positive_evidence=comp_pos,
            concerns=comp_concerns,
            reason=comp_reason,
            related_components=list(set(comp_components)),
        )

        # ---------------------------------------------------------------------
        # OVERALL ASSESSMENT SYNTHESIS
        # ---------------------------------------------------------------------
        all_pos = [item for c in categories.values() for item in c.positive_evidence]
        all_concerns = [item for c in categories.values() for item in c.concerns]

        has_critical = any(c.level == "Concerning" for c in categories.values())
        has_insufficient = any(c.level == "Insufficient Information" for c in categories.values())

        if has_critical:
            overall_status = "Requires Review"
            overall_summary = f"The {arch_val.replace('_', ' ').title()} architecture is functional, but has {len(all_concerns)} structural concern(s) regarding cost allocation, shared datastores, or security exposure."
        elif has_insufficient:
            overall_status = "Needs Architectural Definition"
            overall_summary = "Certain architectural boundaries (such as authentication or database strategy) require explicit specification before production deployment."
        elif len(all_pos) >= 8:
            overall_status = "Production Ready"
            overall_summary = f"The {arch_val.replace('_', ' ').title()} architecture is well-architected, resilient, and ready for deployment on {cloud_val.upper()}."
        else:
            overall_status = "Solid Foundation"
            overall_summary = f"The {arch_val.replace('_', ' ').title()} architecture provides a clean baseline with manageable operational tradeoffs."

        recommendations = []
        if any("Kubernetes cluster" in c for c in all_concerns):
            recommendations.append("Consider migrating from Kubernetes to Serverless Containers (AWS ECS / Cloud Run) to cut idle infrastructure costs.")
        if any("caching" in c.lower() for c in all_concerns):
            recommendations.append("Deploy an in-memory Redis or Dragonfly cache tier to shield primary database from high query volumes.")
        if any("authentication" in c.lower() for c in all_concerns):
            recommendations.append("Enforce OAuth2.0 / JWT token validation at the API Gateway ingress to secure microservices.")

        if not recommendations:
            recommendations.append("Implement OpenTelemetry distributed tracing across all ingress endpoints.")
            recommendations.append("Configure automated multi-AZ database backups and automated point-in-time recovery.")

        return ArchitectureAssessment(
            overall_summary=overall_summary,
            overall_status=overall_status,
            categories=categories,
            strengths_summary=all_pos[:5],
            critical_concerns=all_concerns[:5],
            recommendations=recommendations,
        )

assessment_engine = AssessmentEngine()
