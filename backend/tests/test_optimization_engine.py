import pytest
from app.domain.enums import OptimizationTarget, Orchestration, ArchitectureStyle
from app.domain.models import ProjectConfig
from app.engine.optimization_engine import OptimizationEngine

def test_optimize_for_cost():
    opt_engine = OptimizationEngine()
    cfg = ProjectConfig(orchestration=Orchestration.EKS, architecture=ArchitectureStyle.MICROSERVICES)
    new_cfg, diff, explanation = opt_engine.optimize(cfg, OptimizationTarget.COST)
    assert new_cfg.orchestration != Orchestration.EKS or new_cfg.architecture == ArchitectureStyle.MODULAR_MONOLITH
    assert len(diff.changed) >= 1 or len(diff.removed) >= 1

def test_optimize_for_scalability():
    opt_engine = OptimizationEngine()
    cfg = ProjectConfig(architecture=ArchitectureStyle.MODULAR_MONOLITH)
    new_cfg, diff, explanation = opt_engine.optimize(cfg, OptimizationTarget.SCALABILITY)
    assert new_cfg.architecture == ArchitectureStyle.MICROSERVICES
    assert new_cfg.cache.value == "redis"
