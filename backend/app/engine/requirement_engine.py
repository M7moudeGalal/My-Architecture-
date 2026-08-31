import re
from typing import Dict, Any, List
from ..domain.enums import (
    ProjectType,
    ArchitectureStyle,
    ScaleLevel,
    TrafficLevel,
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
    RequirementState,
)
from ..domain.models import ProjectConfig, RequirementItem, NormalizedRequirements
from ..knowledge.loader import knowledge_loader

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class RequirementEngine:
    def __init__(self):
        self.knowledge = knowledge_loader

    def normalize_config(self, raw_config: ProjectConfig) -> ProjectConfig:
        config_dict = raw_config.model_dump(by_alias=False)

        # Resolve 'auto' architecture style
        if get_val(config_dict.get("architecture")) == "auto":
            config_dict["architecture"] = self._resolve_auto_architecture(raw_config)

        # Resolve 'auto' database
        if get_val(config_dict.get("database")) == "auto":
            config_dict["database"] = self._resolve_auto_database(raw_config)

        # Resolve 'auto' cache
        if get_val(config_dict.get("cache")) == "auto":
            config_dict["cache"] = self._resolve_auto_cache(raw_config)

        # Resolve 'auto' messaging
        if get_val(config_dict.get("messaging")) == "auto":
            config_dict["messaging"] = self._resolve_auto_messaging(raw_config)

        # Resolve 'auto' database strategy
        if get_val(config_dict.get("database_strategy")) == "auto":
            arch = get_val(config_dict["architecture"])
            if arch == "cqrs":
                config_dict["database_strategy"] = DatabaseStrategy.CQRS_READ_WRITE_SPLIT
            elif arch in ["microservices", "event_driven", "rag_ai_pipeline"]:
                config_dict["database_strategy"] = DatabaseStrategy.DATABASE_PER_SERVICE
            else:
                config_dict["database_strategy"] = DatabaseStrategy.SHARED

        # Resolve 'auto' storage
        if get_val(config_dict.get("storage")) == "auto":
            cloud = get_val(config_dict.get("cloud"))
            if cloud == "aws":
                config_dict["storage"] = StorageType.S3
            elif cloud == "gcp":
                config_dict["storage"] = StorageType.GOOGLE_CLOUD_STORAGE
            elif cloud == "azure":
                config_dict["storage"] = StorageType.AZURE_BLOB
            elif cloud == "cloudflare":
                config_dict["storage"] = StorageType.CLOUDFLARE_R2
            else:
                config_dict["storage"] = StorageType.S3

        # Resolve 'auto' orchestration
        if get_val(config_dict.get("orchestration")) == "auto":
            cloud = get_val(config_dict.get("cloud"))
            arch = get_val(config_dict.get("architecture"))
            if arch == "edge_computing" or cloud == "cloudflare":
                config_dict["orchestration"] = Orchestration.CLOUDFLARE_WORKERS
            elif cloud == "gcp":
                config_dict["orchestration"] = Orchestration.GKE if arch == "microservices" else Orchestration.CLOUD_RUN
            elif cloud == "azure":
                config_dict["orchestration"] = Orchestration.AKS if arch == "microservices" else Orchestration.CONTAINER_APPS
            else:
                config_dict["orchestration"] = Orchestration.EKS if arch in ["microservices", "service_mesh"] else Orchestration.ECS

        return ProjectConfig(**config_dict)

    def extract_from_prompt(self, prompt: str) -> NormalizedRequirements:
        lower = prompt.lower()

        # 1. Project Type Deep Inference
        project_type = ProjectType.SAAS
        if any(w in lower for w in ["rag", "llm", "ai agent", "gpt", "embedding", "vector", "openai", "copilot", "langchain", "chatbot"]):
            project_type = ProjectType.AI_AGENT
        elif any(w in lower for w in ["order book", "matching engine", "trading", "exchange", "crypto", "stock", "l3", "hft", "liquidation"]):
            project_type = ProjectType.CRYPTO_EXCHANGE
        elif any(w in lower for w in ["collab", "crdt", "canvas", "figma", "notion", "miro", "whiteboard", "live cursor", "shared doc"]):
            project_type = ProjectType.COLLABORATIVE_TOOL
        elif any(w in lower for w in ["telemetry", "analytics", "clickhouse", "olap", "sensor data", "data pipeline", "flink", "etl"]):
            project_type = ProjectType.ANALYTICS_PIPELINE
        elif any(w in lower for w in ["shop", "e-commerce", "store", "cart", "catalog", "checkout", "retail", "marketplace"]):
            project_type = ProjectType.ECOMMERCE
        elif any(w in lower for w in ["bank", "fintech", "payment", "ledger", "pci-dss", "wallet", "ach", "card processing"]):
            project_type = ProjectType.FINTECH
        elif any(w in lower for w in ["health", "doctor", "medical", "hospital", "patient", "ehr", "telehealth", "hipaa", "clinic"]):
            project_type = ProjectType.HEALTHCARE
        elif any(w in lower for w in ["stream", "video", "media", "transcode", "broadcast", "audio", "movie", "youtube", "twitch", "hls"]):
            project_type = ProjectType.STREAMING
        elif any(w in lower for w in ["food", "deliver", "ride", "uber", "courier", "dispatch", "restaurant", "driver"]):
            project_type = ProjectType.FOOD_DELIVERY
        elif any(w in lower for w in ["game", "multiplayer", "matchmaking", "leaderboard", "unreal", "unity"]):
            project_type = ProjectType.GAMING
        elif any(w in lower for w in ["course", "learn", "student", "education", "school", "lms", "university"]):
            project_type = ProjectType.EDUCATION
        elif any(w in lower for w in ["sensor", "iot", "device", "mqtt"]):
            project_type = ProjectType.IOT
        elif any(w in lower for w in ["social", "feed", "friend", "post", "follower"]):
            project_type = ProjectType.SOCIAL

        # 2. Scale Level & Concurrency
        scale = ScaleLevel.FROM_10K_100K
        if any(w in lower for w in ["million", "1m", "5m", "10m", "500k req", "massive", "billion", "high-scale"]):
            scale = ScaleLevel.MORE_THAN_1M
        elif any(w in lower for w in ["100k", "200k", "50k", "high scale"]):
            scale = ScaleLevel.FROM_100K_1M
        elif any(w in lower for w in ["startup", "small", "mvp", "internal", "<1k", "100 users", "bootstrap"]):
            scale = ScaleLevel.LESS_THAN_1K

        # 3. Traffic Profile
        traffic = TrafficLevel.HIGH if scale in [ScaleLevel.FROM_100K_1M, ScaleLevel.MORE_THAN_1M] else TrafficLevel.MODERATE
        if any(w in lower for w in ["burst", "flash sale", "black friday", "unpredictable", "spike"]):
            traffic = TrafficLevel.UNPREDICTABLE
        elif any(w in lower for w in ["ultra high", "sub-millisecond", "500k req", "nanosecond", "heavy"]):
            traffic = TrafficLevel.VERY_HIGH

        # 4. Architecture Style Inference
        arch = ArchitectureStyle.AUTO
        if any(w in lower for w in ["rag", "ai pipeline", "vector search", "llm agent"]):
            arch = ArchitectureStyle.RAG_AI_PIPELINE
        elif any(w in lower for w in ["cqrs", "command query", "read model"]):
            arch = ArchitectureStyle.CQRS
        elif any(w in lower for w in ["clean architecture", "hexagonal", "ports and adapters", "onion"]):
            arch = ArchitectureStyle.CLEAN_ARCHITECTURE
        elif any(w in lower for w in ["service mesh", "istio", "envoy sidecar"]):
            arch = ArchitectureStyle.SERVICE_MESH
        elif any(w in lower for w in ["edge", "cloudflare workers", "jamstack", "sub-30ms"]):
            arch = ArchitectureStyle.EDGE_COMPUTING
        elif any(w in lower for w in ["event-driven", "kafka", "event sourcing", "asynchronous stream"]):
            arch = ArchitectureStyle.EVENT_DRIVEN
        elif "microservice" in lower:
            arch = ArchitectureStyle.MICROSERVICES
        elif any(w in lower for w in ["serverless", "lambda", "cloud functions", "faas"]):
            arch = ArchitectureStyle.SERVERLESS
        elif "modular monolith" in lower:
            arch = ArchitectureStyle.MODULAR_MONOLITH
        elif "monolith" in lower:
            arch = ArchitectureStyle.MONOLITH

        # 5. Cloud Ecosystem Inference
        cloud = CloudProvider.AWS
        if any(w in lower for w in ["cloudflare", "r2", "workers kv"]):
            cloud = CloudProvider.CLOUDFLARE
        elif any(w in lower for w in ["gcp", "google cloud", "google", "bigquery"]):
            cloud = CloudProvider.GCP
        elif any(w in lower for w in ["azure", "microsoft"]):
            cloud = CloudProvider.AZURE

        # 6. Database Inference
        database = DatabaseType.AUTO
        if any(w in lower for w in ["pinecone"]):
            database = DatabaseType.PINECONE
        elif any(w in lower for w in ["pgvector"]):
            database = DatabaseType.PGVECTOR
        elif any(w in lower for w in ["qdrant"]):
            database = DatabaseType.QDRANT
        elif any(w in lower for w in ["clickhouse"]):
            database = DatabaseType.CLICKHOUSE
        elif any(w in lower for w in ["cockroach"]):
            database = DatabaseType.COCKROACHDB
        elif any(w in lower for w in ["scylla"]):
            database = DatabaseType.SCYLLADB
        elif any(w in lower for w in ["turso"]):
            database = DatabaseType.TURSO
        elif any(w in lower for w in ["supabase"]):
            database = DatabaseType.SUPABASE
        elif any(w in lower for w in ["mongo", "documentdb"]):
            database = DatabaseType.MONGODB
        elif "dynamo" in lower:
            database = DatabaseType.DYNAMODB
        elif "cassandra" in lower:
            database = DatabaseType.CASSANDRA
        elif "mysql" in lower:
            database = DatabaseType.MYSQL
        elif any(w in lower for w in ["postgres", "rds"]):
            database = DatabaseType.POSTGRESQL

        # 7. Messaging Inference
        messaging = MessagingType.AUTO
        if any(w in lower for w in ["redpanda"]):
            messaging = MessagingType.REDPANDA
        elif any(w in lower for w in ["nats"]):
            messaging = MessagingType.NATS
        elif any(w in lower for w in ["pulsar"]):
            messaging = MessagingType.PULSAR
        elif "kafka" in lower:
            messaging = MessagingType.KAFKA
        elif "rabbit" in lower:
            messaging = MessagingType.RABBITMQ
        elif "sqs" in lower or "sns" in lower:
            messaging = MessagingType.AWS_SQS
        elif "pubsub" in lower or "pub/sub" in lower:
            messaging = MessagingType.GOOGLE_PUBSUB
        elif "service bus" in lower:
            messaging = MessagingType.AZURE_SERVICE_BUS

        # 8. Cache Inference
        cache = CacheType.REDIS if any(w in lower for w in ["redis", "cache", "dragonfly", "fast", "sub-millisecond", "rate limit"]) or scale in [ScaleLevel.FROM_100K_1M, ScaleLevel.MORE_THAN_1M] else CacheType.AUTO
        if "dragonfly" in lower:
            cache = CacheType.DRAGONFLY

        # 9. Orchestration & Compute Inference
        orchestration = Orchestration.AUTO
        if any(w in lower for w in ["cloud run"]):
            orchestration = Orchestration.CLOUD_RUN
        elif any(w in lower for w in ["container apps"]):
            orchestration = Orchestration.CONTAINER_APPS
        elif any(w in lower for w in ["workers", "cloudflare"]):
            orchestration = Orchestration.CLOUDFLARE_WORKERS
        elif any(w in lower for w in ["fly.io", "fly_io"]):
            orchestration = Orchestration.FLY_IO
        elif any(w in lower for w in ["nomad"]):
            orchestration = Orchestration.NOMAD
        elif any(w in lower for w in ["fargate", "ecs"]):
            orchestration = Orchestration.ECS
        elif any(w in lower for w in ["eks", "kubernetes", "k8s"]):
            orchestration = Orchestration.EKS

        # 10. Communication Protocols
        communication = CommunicationType.REST
        if any(w in lower for w in ["websocket", "wss", "realtime", "crdt"]):
            communication = CommunicationType.EVENTS
        elif any(w in lower for w in ["grpc", "protobuf", "binary"]):
            communication = CommunicationType.GRPC
        elif any(w in lower for w in ["graphql", "apollo", "subgraph"]):
            communication = CommunicationType.GRAPHQL
        elif arch in [ArchitectureStyle.EVENT_DRIVEN, ArchitectureStyle.CQRS]:
            communication = CommunicationType.EVENTS

        # 11. Authentication
        auth = AuthType.JWT
        if any(w in lower for w in ["clerk"]):
            auth = AuthType.CLERK
        elif any(w in lower for w in ["supabase auth", "supabase_auth"]):
            auth = AuthType.SUPABASE_AUTH
        elif any(w in lower for w in ["oauth2", "oauth", "sso", "okta", "saml"]):
            auth = AuthType.OAUTH2
        elif any(w in lower for w in ["cognito"]):
            auth = AuthType.AWS_COGNITO

        # 12. Priorities Inference
        priorities: List[PriorityKey] = []
        if any(w in lower for w in ["cheap", "cost", "budget", "low cost", "free tier"]):
            priorities.append(PriorityKey.COST)
        if any(w in lower for w in ["scale", "scalable", "million", "throughput", "concurrency"]):
            priorities.append(PriorityKey.SCALABILITY)
        if any(w in lower for w in ["fast", "sub-millisecond", "latency", "performance", "speed", "realtime"]):
            priorities.append(PriorityKey.PERFORMANCE)
        if any(w in lower for w in ["security", "hipaa", "audit", "compliance", "secure", "zero-trust"]):
            priorities.append(PriorityKey.SECURITY)
        if any(w in lower for w in ["simple", "simplicity", "maintainable", "developer velocity", "clean"]):
            priorities.append(PriorityKey.SIMPLICITY)
        if not priorities:
            priorities = [PriorityKey.SCALABILITY, PriorityKey.PERFORMANCE, PriorityKey.SECURITY]

        raw_cfg = ProjectConfig(
            project_type=project_type,
            custom_description=prompt,
            scale=scale,
            traffic=traffic,
            architecture=arch,
            database=database,
            cloud=cloud,
            containerization=Containerization.DOCKER,
            orchestration=orchestration,
            communication=communication,
            cache=cache,
            messaging=messaging,
            auth=auth,
            priorities=priorities,
        )

        normalized_cfg = self.normalize_config(raw_cfg)

        explicit_reqs = []
        inferred_reqs = []
        assumptions = []

        cloud_s = get_val(normalized_cfg.cloud).upper()
        arch_s = get_val(normalized_cfg.architecture)
        db_s = get_val(normalized_cfg.database)

        if "aws" in lower or "gcp" in lower or "azure" in lower or "cloudflare" in lower:
            explicit_reqs.append(f"Cloud provider set to {cloud_s}")
        else:
            inferred_reqs.append(f"Defaulted cloud infrastructure to {cloud_s}")

        if any(term in lower for term in ["microservice", "event", "monolith", "serverless", "rag", "cqrs", "clean"]):
            explicit_reqs.append(f"Architecture style set to {arch_s}")
        else:
            inferred_reqs.append(f"Inferred topology structure as {arch_s}")

        if any(db in lower for db in ["postgres", "mysql", "mongo", "dynamo", "cassandra", "clickhouse", "pinecone", "pgvector", "cockroach"]):
            explicit_reqs.append(f"Database datastore chosen as {db_s}")
        else:
            assumptions.append(f"Assumed domain datastore: {db_s}")

        return NormalizedRequirements(
            config=normalized_cfg,
            explicit_requirements=explicit_reqs,
            inferred_requirements=inferred_reqs,
            assumptions=assumptions,
            business_domains=[],
            critical_workflows=[],
            confidence=0.96,
        )

    def _resolve_auto_architecture(self, cfg: ProjectConfig) -> ArchitectureStyle:
        project_val = get_val(cfg.project_type)
        scale_val = get_val(cfg.scale)
        priorities_val = [get_val(p) for p in cfg.priorities]
        traffic_val = get_val(cfg.traffic)

        if project_val == "ai_agent":
            return ArchitectureStyle.RAG_AI_PIPELINE
        if project_val in ["crypto_exchange", "analytics_pipeline"]:
            return ArchitectureStyle.EVENT_DRIVEN
        if project_val == "collaborative_tool":
            return ArchitectureStyle.EVENT_DRIVEN
        if scale_val in ["<1K", "1K-10K"] and "simplicity" in priorities_val:
            return ArchitectureStyle.MODULAR_MONOLITH
        if scale_val in ["100K-1M", "1M+"] or "scalability" in priorities_val:
            if project_val in ["fintech", "streaming", "iot"]:
                return ArchitectureStyle.EVENT_DRIVEN
            return ArchitectureStyle.MICROSERVICES
        if traffic_val == "unpredictable" and "cost" in priorities_val:
            return ArchitectureStyle.SERVERLESS
        return ArchitectureStyle.MODULAR_MONOLITH if scale_val == "<1K" else ArchitectureStyle.MICROSERVICES

    def _resolve_auto_database(self, cfg: ProjectConfig) -> DatabaseType:
        project_val = get_val(cfg.project_type)
        arch_val = get_val(cfg.architecture)

        if arch_val == "rag_ai_pipeline" or project_val == "ai_agent":
            return DatabaseType.PINECONE
        if project_val == "analytics_pipeline":
            return DatabaseType.CLICKHOUSE
        if project_val == "collaborative_tool":
            return DatabaseType.SUPABASE
        if project_val in ["crypto_exchange", "fintech", "healthcare", "ecommerce", "saas", "education"]:
            return DatabaseType.POSTGRESQL
        if project_val in ["food_delivery", "social"]:
            return DatabaseType.MONGODB
        if project_val in ["streaming", "iot", "gaming"]:
            return DatabaseType.CASSANDRA
        return DatabaseType.POSTGRESQL

    def _resolve_auto_cache(self, cfg: ProjectConfig) -> CacheType:
        scale_val = get_val(cfg.scale)
        priorities_val = [get_val(p) for p in cfg.priorities]
        project_val = get_val(cfg.project_type)
        if project_val == "crypto_exchange":
            return CacheType.DRAGONFLY
        if project_val in ["gaming", "collaborative_tool", "analytics_pipeline"] or scale_val in ["10K-100K", "100K-1M", "1M+"] or "performance" in priorities_val:
            return CacheType.REDIS
        return CacheType.NONE

    def _resolve_auto_messaging(self, cfg: ProjectConfig) -> MessagingType:
        arch_val = get_val(cfg.architecture)
        project_val = get_val(cfg.project_type)
        cloud_val = get_val(cfg.cloud)

        if project_val == "crypto_exchange":
            return MessagingType.REDPANDA
        if project_val == "collaborative_tool":
            return MessagingType.NATS
        if arch_val in ["event_driven", "cqrs"] or project_val in ["fintech", "streaming", "iot", "analytics_pipeline"]:
            return MessagingType.KAFKA
        if arch_val == "microservices":
            if cloud_val == "aws":
                return MessagingType.AWS_SQS
            elif cloud_val == "gcp":
                return MessagingType.GOOGLE_PUBSUB
            elif cloud_val == "azure":
                return MessagingType.AZURE_SERVICE_BUS
            return MessagingType.RABBITMQ
        return MessagingType.NONE
