import pytest
from app.domain.enums import ProjectType, ArchitectureStyle, CloudProvider, DatabaseType, CacheType, MessagingType, Orchestration
from app.domain.models import ProjectConfig
from app.engine.architecture_engine import ArchitectureEngine
from app.utils.graph import validate_graph_integrity

def test_generate_microservices_graph():
    engine = ArchitectureEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.ECOMMERCE,
        architecture=ArchitectureStyle.MICROSERVICES,
        orchestration=Orchestration.EKS,
        cloud=CloudProvider.AWS,
        database=DatabaseType.POSTGRESQL,
        cache=CacheType.REDIS,
        messaging=MessagingType.KAFKA
    )
    graph = engine.generate_graph(cfg)
    assert len(graph.nodes) >= 6
    assert len(graph.edges) >= 5

    valid, errors = validate_graph_integrity(graph)
    assert valid is True
    assert len(errors) == 0

def test_generate_microservices_with_no_orchestration():
    engine = ArchitectureEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.ECOMMERCE,
        architecture=ArchitectureStyle.MICROSERVICES,
        orchestration=Orchestration.NONE,
        cloud=CloudProvider.AWS,
        database=DatabaseType.POSTGRESQL
    )
    graph = engine.generate_graph(cfg)
    node_ids = [n.id for n in graph.nodes]
    # Ensure NO cluster / EKS node is created
    assert not any("cluster" in nid for nid in node_ids)
    assert not any("eks" in nid for nid in node_ids)

def test_generate_modular_monolith_graph():
    engine = ArchitectureEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.SAAS,
        architecture=ArchitectureStyle.MODULAR_MONOLITH,
        cloud=CloudProvider.AWS,
        database=DatabaseType.POSTGRESQL
    )
    graph = engine.generate_graph(cfg)
    node_ids = [n.id for n in graph.nodes]
    assert "core-monolith" in node_ids
    assert "api-gateway" in node_ids
    assert "primary-db" in node_ids

def test_generate_serverless_graph():
    engine = ArchitectureEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.STREAMING,
        architecture=ArchitectureStyle.SERVERLESS,
        cloud=CloudProvider.GCP
    )
    graph = engine.generate_graph(cfg)
    fn_nodes = [n for n in graph.nodes if n.id.startswith("fn-")]
    assert len(fn_nodes) >= 2
