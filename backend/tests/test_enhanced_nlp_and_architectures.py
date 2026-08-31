import pytest
from app.domain.models import ProjectConfig
from app.domain.enums import (
    ProjectType,
    ArchitectureStyle,
    DatabaseType,
    MessagingType,
    CacheType,
    CloudProvider,
    Orchestration,
)
from app.engine.requirement_engine import RequirementEngine
from app.engine.architecture_engine import ArchitectureEngine
from app.engine.decision_engine import DecisionEngine

def test_nlp_extract_ai_agent_rag():
    engine = RequirementEngine()
    prompt = "Build an enterprise AI Copilot with FastAPI, LangChain, Pinecone vector embeddings search, and OpenAI streaming tokens."
    req = engine.extract_from_prompt(prompt)
    assert req.config.project_type == ProjectType.AI_AGENT
    assert req.config.architecture == ArchitectureStyle.RAG_AI_PIPELINE
    assert req.config.database == DatabaseType.PINECONE

def test_nlp_extract_crypto_exchange():
    engine = RequirementEngine()
    prompt = "Build a sub-millisecond crypto order matching exchange handling 500k req/sec with Rust, L3 in-memory order book, Redpanda streaming, and ClickHouse telemetry."
    req = engine.extract_from_prompt(prompt)
    assert req.config.project_type == ProjectType.CRYPTO_EXCHANGE
    assert req.config.messaging == MessagingType.REDPANDA
    assert req.config.database == DatabaseType.CLICKHOUSE

def test_nlp_extract_crdt_collab():
    engine = RequirementEngine()
    prompt = "Create a real-time collaborative whiteboard with WebSockets, CRDT synchronization, NATS pub/sub, and Supabase PostgreSQL."
    req = engine.extract_from_prompt(prompt)
    assert req.config.project_type == ProjectType.COLLABORATIVE_TOOL
    assert req.config.messaging == MessagingType.NATS
    assert req.config.database == DatabaseType.SUPABASE

def test_nlp_extract_cqrs_pattern():
    engine = RequirementEngine()
    prompt = "Design a high-scale booking platform using CQRS and Event Sourcing with Kafka."
    req = engine.extract_from_prompt(prompt)
    assert req.config.architecture == ArchitectureStyle.CQRS
    assert req.config.messaging == MessagingType.KAFKA

def test_architecture_engine_synthesizes_rag_pipeline():
    arch_engine = ArchitectureEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.AI_AGENT,
        architecture=ArchitectureStyle.RAG_AI_PIPELINE,
        database=DatabaseType.PINECONE
    )
    graph = arch_engine.generate_graph(cfg)
    node_ids = [n.id for n in graph.nodes]
    assert "llm-orchestrator" in node_ids
    assert "embedding-worker" in node_ids
    assert "vector-database" in node_ids
    assert any(e.type == "vector" for e in graph.edges)

def test_architecture_engine_synthesizes_cqrs():
    arch_engine = ArchitectureEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.ECOMMERCE,
        architecture=ArchitectureStyle.CQRS,
        database=DatabaseType.POSTGRESQL
    )
    graph = arch_engine.generate_graph(cfg)
    node_ids = [n.id for n in graph.nodes]
    assert "command-service" in node_ids
    assert "query-service" in node_ids

def test_decision_engine_generates_rag_adrs():
    dec_engine = DecisionEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.AI_AGENT,
        architecture=ArchitectureStyle.RAG_AI_PIPELINE,
        database=DatabaseType.PINECONE,
        messaging=MessagingType.REDPANDA
    )
    adrs = dec_engine.generate_adrs(cfg)
    decisions = dec_engine.generate_decisions(cfg)
    assert len(adrs) >= 2
    assert any("RAG" in d.decision for d in decisions)
    assert any("Vector" in d.decision for d in decisions)
