import pytest
from app.domain.enums import ProjectType, AuthType, ScaleLevel, Severity
from app.domain.models import ProjectConfig
from app.engine.architecture_engine import ArchitectureEngine
from app.engine.validation_engine import ValidationEngine

def test_validation_unauthenticated_gateway():
    v_engine = ValidationEngine()
    a_engine = ArchitectureEngine()
    cfg = ProjectConfig(auth=AuthType.NONE)
    graph = a_engine.generate_graph(cfg)
    res = v_engine.validate(cfg, graph)
    assert len(res.conflicts) >= 1
    assert any(c.code == "SEC_NO_AUTH" for c in res.conflicts)

def test_validation_healthcare_risks():
    v_engine = ValidationEngine()
    a_engine = ArchitectureEngine()
    cfg = ProjectConfig(project_type=ProjectType.HEALTHCARE)
    graph = a_engine.generate_graph(cfg)
    risks = v_engine.analyze_risks(cfg, graph)
    assert any(r.id == "RISK_HIPAA_PHI_EXPOSURE" for r in risks)

def test_validation_high_scale_database_risk():
    v_engine = ValidationEngine()
    a_engine = ArchitectureEngine()
    cfg = ProjectConfig(scale=ScaleLevel.MORE_THAN_1M)
    graph = a_engine.generate_graph(cfg)
    risks = v_engine.analyze_risks(cfg, graph)
    assert any(r.id == "RISK_DATABASE_BOTTLENECK" for r in risks)
