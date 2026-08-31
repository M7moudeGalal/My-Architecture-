from enum import Enum

class NodeCategory(str, Enum):
    CLIENT = "client"
    GATEWAY = "gateway"
    SERVICE = "service"
    DATABASE = "database"
    VECTOR_DB = "vector_db"
    CACHE = "cache"
    QUEUE = "queue"
    STORAGE = "storage"
    CLOUD = "cloud"
    KUBERNETES = "kubernetes"
    CONTAINER = "container"
    AUTH = "auth"
    EXTERNAL = "external"
    OBSERVABILITY = "observability"
    SECURITY = "security"
    AI_MODEL = "ai_model"

class ArchitectureLayer(int, Enum):
    CLIENT = 0
    GATEWAY = 1
    APPLICATION = 2
    SERVICES = 3
    MESSAGING = 4
    CACHE = 5
    DATA = 6
    STORAGE = 7
    EXTERNAL = 8
    OBSERVABILITY = 9
    SECURITY = 10
    INFRASTRUCTURE = 11

class EdgeType(str, Enum):
    SYNC = "sync"
    ASYNC = "async"
    DATABASE = "database"
    EVENT = "event"
    CACHE = "cache"
    STORAGE = "storage"
    STREAM = "stream"
    VECTOR = "vector"

class ConnectionProtocol(str, Enum):
    HTTPS = "HTTPS"
    WSS = "WSS / WebSockets"
    WEBRTC = "WebRTC"
    REST = "REST API"
    GRPC = "gRPC / HTTP2"
    GRAPHQL = "GraphQL"
    SQL = "SQL Connection Pool"
    REDIS_RESP = "Redis RESP"
    KAFKA = "Kafka Protocol"
    NATS = "NATS JetStream Protocol"
    AMQP = "AMQP 0-9-1"
    S3_API = "S3 Object API"
    VECTOR_KNN = "Vector k-NN / Cosine Query"
    SSE = "Server-Sent Events"

class TaskComplexity(str, Enum):
    FAST = "fast"
    STANDARD = "standard"
    REASONING = "reasoning"
    VISION = "vision"
