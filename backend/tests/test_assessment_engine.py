import pytest
from app.domain.models import ProjectConfig
from app.domain.enums import (
    ProjectType,
    ArchitectureStyle,
    ScaleLevel,
    DatabaseType,
    MessagingType,
    CacheType,
    CloudProvider,
    Orchestration,
    AuthType,
)
from app.engine.architecture_engine import ArchitectureEngine
from app.engine.assessment_engine import AssessmentEngine

def test_all_six_categories_evaluated():
    arch_engine = ArchitectureEngine()
    assess_engine = AssessmentEngine()

    cfg = ProjectConfig(
        project_type=ProjectType.ECOMMERCE,
        architecture=ArchitectureStyle.MICROSERVICES,
        orchestration=Orchestration.EKS,
        database=DatabaseType.POSTGRESQL,
        cache=CacheType.REDIS,
        messaging=MessagingType.KAFKA,
        cloud=CloudProvider.AWS,
        auth=AuthType.JWT,
    )
    graph = arch_engine.generate_graph(cfg)
    assessment = assess_engine.assess_architecture(cfg, graph)

    expected_categories = ["scalability", "performance", "security", "maintainability", "cost", "complexity"]
    for cat in expected_categories:
        assert cat in assessment.categories
        item = assessment.categories[cat]
        assert item.level in ["Optimal", "Strong", "Moderate", "Low", "Concerning", "Insufficient Information"]
        assert len(item.reason) >= 5
        assert isinstance(item.positive_evidence, list)
        assert isinstance(item.concerns, list)
        assert isinstance(item.related_components, list)

def test_evidence_based_scalability():
    arch_engine = ArchitectureEngine()
    assess_engine = AssessmentEngine()

    cfg = ProjectConfig(
        architecture=ArchitectureStyle.MICROSERVICES,
        orchestration=Orchestration.EKS,
        cache=CacheType.REDIS,
        messaging=MessagingType.KAFKA,
        scale=ScaleLevel.MORE_THAN_1M,
    )
    graph = arch_engine.generate_graph(cfg)
    assessment = assess_engine.assess_architecture(cfg, graph)

    scal = assessment.categories["scalability"]
    assert scal.level in ["Optimal", "Strong"]
    assert any("Microservices" in e for e in scal.positive_evidence)
    assert any("EKS" in e for e in scal.positive_evidence)
    assert any("REDIS" in e for e in scal.positive_evidence)

def test_insufficient_information_security():
    arch_engine = ArchitectureEngine()
    assess_engine = AssessmentEngine()

    cfg = ProjectConfig(auth=AuthType.NONE)
    graph = arch_engine.generate_graph(cfg)
    assessment = assess_engine.assess_architecture(cfg, graph)

    sec = assessment.categories["security"]
    assert sec.level in ["Insufficient Information", "Concerning"]
    assert "No authentication" in sec.reason or "exposed" in sec.reason.lower()

def test_evidence_based_cost_concerning():
    arch_engine = ArchitectureEngine()
    assess_engine = AssessmentEngine()

    cfg = ProjectConfig(
        scale=ScaleLevel.LESS_THAN_1K,
        orchestration=Orchestration.EKS,
        messaging=MessagingType.KAFKA,
    )
    graph = arch_engine.generate_graph(cfg)
    assessment = assess_engine.assess_architecture(cfg, graph)

    cost = assessment.categories["cost"]
    assert cost.level in ["Concerning", "Moderate"]
    assert any("Kubernetes" in c for c in cost.concerns)
