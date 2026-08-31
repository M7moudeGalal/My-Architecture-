import pytest
from app.domain.enums import (
    ProjectType,
    ArchitectureStyle,
    ScaleLevel,
    TrafficLevel,
    CloudProvider,
    DatabaseType,
    DatabaseStrategy,
    Containerization,
    Orchestration,
    CacheType,
    MessagingType,
    PriorityKey,
    OptimizationTarget,
)
from app.domain.models import ProjectConfig
from app.services.architecture_service import architecture_service
from app.services.geno_service import geno_service

def test_scenario_1_small_saas_simplicity():
    """Small SaaS, Users < 10K, Low traffic, Priority: simplicity -> Modular Monolith, NOT Kubernetes."""
    cfg = ProjectConfig(
        project_type=ProjectType.SAAS,
        scale=ScaleLevel.LESS_THAN_1K,
        traffic=TrafficLevel.LOW,
        architecture=ArchitectureStyle.AUTO,
        priorities=[PriorityKey.SIMPLICITY, PriorityKey.COST],
    )
    res = architecture_service.generate(cfg)
    assert res.config.architecture == ArchitectureStyle.MODULAR_MONOLITH
    node_technologies = [n.technology for n in res.graph.nodes]
    assert not any("EKS" in tech or "Kubernetes" in tech for tech in node_technologies)

def test_scenario_2_large_ecommerce():
    """Large e-commerce, 1M+ users, High traffic, AWS, Microservices, Docker, EKS, PostgreSQL, Redis, Kafka."""
    cfg = ProjectConfig(
        project_type=ProjectType.ECOMMERCE,
        scale=ScaleLevel.MORE_THAN_1M,
        traffic=TrafficLevel.HIGH,
        architecture=ArchitectureStyle.MICROSERVICES,
        cloud=CloudProvider.AWS,
        containerization=Containerization.DOCKER,
        orchestration=Orchestration.EKS,
        database=DatabaseType.POSTGRESQL,
        cache=CacheType.REDIS,
        messaging=MessagingType.KAFKA,
        priorities=[PriorityKey.SCALABILITY, PriorityKey.PERFORMANCE],
    )
    res = architecture_service.generate(cfg)
    assert res.score.overall >= 80
    assert len(res.graph.nodes) >= 6

def test_scenario_3_small_startup_eks_cost_warning():
    """Small startup, AWS, User chooses EKS, Low traffic, Priority: cost -> Warn that EKS may be excessive."""
    cfg = ProjectConfig(
        scale=ScaleLevel.LESS_THAN_1K,
        traffic=TrafficLevel.LOW,
        orchestration=Orchestration.EKS,
        priorities=[PriorityKey.COST],
    )
    res = architecture_service.generate(cfg)
    warning_codes = [w.code for w in res.validation.warnings]
    assert "COMPAT_LOW_SCALE_K8S_COST" in warning_codes

def test_scenario_4_microservices_shared_database_warning():
    """Microservices + Shared database -> Database coupling warning."""
    cfg = ProjectConfig(
        architecture=ArchitectureStyle.MICROSERVICES,
        database_strategy=DatabaseStrategy.SHARED,
    )
    res = architecture_service.generate(cfg)
    warning_codes = [w.code for w in res.validation.warnings]
    assert "COMPAT_MICROSERVICES_SHARED_DB" in warning_codes

def test_scenario_5_healthcare_tenant_isolation_risk():
    """Healthcare -> HIPAA & PHI isolation analysis."""
    cfg = ProjectConfig(project_type=ProjectType.HEALTHCARE)
    res = architecture_service.generate(cfg)
    risks = geno_service.validation_engine.analyze_risks(res.config, res.graph)
    assert any(r.id == "RISK_HIPAA_PHI_EXPOSURE" for r in risks)

def test_scenario_6_serverless_burst_traffic():
    """Serverless, High burst traffic -> Serverless candidates."""
    cfg = ProjectConfig(
        architecture=ArchitectureStyle.SERVERLESS,
        traffic=TrafficLevel.UNPREDICTABLE,
        cloud=CloudProvider.AWS,
    )
    res = architecture_service.generate(cfg)
    fn_nodes = [n for n in res.graph.nodes if "Lambda" in n.technology or "Function" in n.name]
    assert len(fn_nodes) >= 1

def test_scenario_7_migration_aws_eks_to_azure_aks():
    """Migration: AWS EKS -> Azure AKS -> technology mapping and migration diff."""
    cfg = ProjectConfig(
        cloud=CloudProvider.AWS,
        orchestration=Orchestration.EKS,
    )
    new_cfg, diff, steps, risks = geno_service.migration_engine.migrate_cloud(cfg, CloudProvider.AZURE)
    assert new_cfg.cloud == CloudProvider.AZURE
    assert new_cfg.orchestration == Orchestration.AKS
    assert len(steps) >= 3

def test_scenario_8_optimize_high_cost_architecture():
    """Optimization: High cost architecture -> optimize cost -> changes + explanations + diff."""
    cfg = ProjectConfig(
        orchestration=Orchestration.EKS,
        architecture=ArchitectureStyle.MICROSERVICES,
    )
    new_cfg, diff, explanation = geno_service.optimization_engine.optimize(cfg, OptimizationTarget.COST)
    assert len(diff.changed) >= 1 or len(diff.removed) >= 1
    assert "cost" in explanation.lower() or "ecs" in explanation.lower() or "monolith" in explanation.lower()
