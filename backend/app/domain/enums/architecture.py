from enum import Enum

class ArchitectureStyle(str, Enum):
    AUTO = "auto"
    MONOLITH = "monolith"
    MODULAR_MONOLITH = "modular_monolith"
    MICROSERVICES = "microservices"
    SERVERLESS = "serverless"
    EVENT_DRIVEN = "event_driven"
    CQRS = "cqrs"
    CLEAN_ARCHITECTURE = "clean_architecture"
    SERVICE_MESH = "service_mesh"
    RAG_AI_PIPELINE = "rag_ai_pipeline"
    EDGE_COMPUTING = "edge_computing"
    MULTI_REGION = "multi_region"
    FEDERATED_GRAPHQL = "federated_graphql"

class ProjectType(str, Enum):
    ECOMMERCE = "ecommerce"
    FINTECH = "fintech"
    HEALTHCARE = "healthcare"
    EDUCATION = "education"
    SOCIAL = "social"
    FOOD_DELIVERY = "food_delivery"
    SAAS = "saas"
    STREAMING = "streaming"
    IOT = "iot"
    AI_AGENT = "ai_agent"
    GAMING = "gaming"
    CRYPTO_EXCHANGE = "crypto_exchange"
    COLLABORATIVE_TOOL = "collaborative_tool"
    ANALYTICS_PIPELINE = "analytics_pipeline"
    CUSTOM = "custom"

class ScaleLevel(str, Enum):
    LESS_THAN_1K = "<1K"
    FROM_1K_10K = "1K-10K"
    FROM_10K_100K = "10K-100K"
    FROM_100K_1M = "100K-1M"
    MORE_THAN_1M = "1M+"

class TrafficLevel(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    VERY_HIGH = "very_high"
    UNPREDICTABLE = "unpredictable"

class PriorityKey(str, Enum):
    SCALABILITY = "scalability"
    PERFORMANCE = "performance"
    SECURITY = "security"
    MAINTAINABILITY = "maintainability"
    COST = "cost"
    SIMPLICITY = "simplicity"
    AVAILABILITY = "availability"

class OptimizationTarget(str, Enum):
    COST = "cost"
    SCALABILITY = "scalability"
    PERFORMANCE = "performance"
    SIMPLICITY = "simplicity"

class GenoMode(str, Enum):
    ARCHITECT = "architect"
    REVIEWER = "reviewer"
    OPTIMIZER = "optimizer"
    MIGRATOR = "migrator"
    EXPLAINER = "explainer"
