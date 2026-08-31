import pytest
from app.domain.enums import ProjectType, ArchitectureStyle, ScaleLevel, PriorityKey, ValidationStatus
from app.domain.models import ProjectConfig, ArchitectureNode, ArchitectureEdge, ScoreMetrics, ArchitectureScore, ArchitecturalDecisionRecord

def test_project_config_defaults():
    cfg = ProjectConfig()
    assert cfg.project_type == ProjectType.ECOMMERCE
    assert cfg.scale == ScaleLevel.FROM_10K_100K
    assert cfg.architecture == ArchitectureStyle.AUTO

def test_project_config_aliases():
    cfg = ProjectConfig.model_validate({
        "projectType": "fintech",
        "scale": "1M+",
        "architecture": "microservices",
        "database": "postgresql",
        "cloud": "aws",
        "priorities": ["scalability", "security"]
    })
    assert cfg.project_type == ProjectType.FINTECH
    assert cfg.scale == ScaleLevel.MORE_THAN_1M
    assert cfg.architecture == ArchitectureStyle.MICROSERVICES

def test_architecture_node_model():
    node = ArchitectureNode(
        id="order-service",
        name="Order Service",
        technology="FastAPI",
        category="service",
        layer=1,
        status=ValidationStatus.VALID,
        responsibilities=["Create orders", "Track status"]
    )
    assert node.id == "order-service"
    assert len(node.responsibilities) == 2

def test_architecture_edge_model():
    edge = ArchitectureEdge(
        id="edge-1",
        source="client",
        target="gateway",
        type="sync"
    )
    assert edge.source == "client"
    assert edge.target == "gateway"

def test_score_metrics_model():
    metrics = ScoreMetrics(scalability=90, performance=85, security=95, maintainability=80, cost=70, complexity=75)
    score = ArchitectureScore(overall=83, metrics=metrics)
    assert score.overall == 83
    assert score.metrics.scalability == 90

def test_adr_model():
    adr = ArchitecturalDecisionRecord(
        id="ADR-001",
        title="Use Redis Cache",
        context="High read traffic",
        decision="Deploy Redis",
        rationale="Sub-ms latency",
        confidence=0.95
    )
    assert adr.id == "ADR-001"
    assert adr.confidence == 0.95
