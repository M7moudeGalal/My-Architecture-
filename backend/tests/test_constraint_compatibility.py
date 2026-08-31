import pytest
from app.domain.enums import Orchestration, Containerization, ArchitectureStyle, DatabaseStrategy, ScaleLevel, PriorityKey
from app.domain.models import ProjectConfig, ArchitectureGraph
from app.engine.constraint_engine import ConstraintEngine

def test_eks_without_containerization_warning():
    engine = ConstraintEngine()
    cfg = ProjectConfig(
        orchestration=Orchestration.EKS,
        containerization=Containerization.NONE
    )
    findings = engine.evaluate_constraints(cfg, ArchitectureGraph())
    codes = [f.code for f in findings]
    assert "COMPAT_K8S_CONTAINER_REQUIRED" in codes

def test_microservices_shared_db_warning():
    engine = ConstraintEngine()
    cfg = ProjectConfig(
        architecture=ArchitectureStyle.MICROSERVICES,
        database_strategy=DatabaseStrategy.SHARED
    )
    findings = engine.evaluate_constraints(cfg, ArchitectureGraph())
    codes = [f.code for f in findings]
    assert "COMPAT_MICROSERVICES_SHARED_DB" in codes

def test_low_scale_eks_cost_warning():
    engine = ConstraintEngine()
    cfg = ProjectConfig(
        scale=ScaleLevel.LESS_THAN_1K,
        orchestration=Orchestration.EKS,
        priorities=[PriorityKey.COST, PriorityKey.SIMPLICITY]
    )
    findings = engine.evaluate_constraints(cfg, ArchitectureGraph())
    codes = [f.code for f in findings]
    assert "COMPAT_LOW_SCALE_K8S_COST" in codes
