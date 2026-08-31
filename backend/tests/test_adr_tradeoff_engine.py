import pytest
from app.domain.enums import ArchitectureStyle, DatabaseType, CacheType
from app.domain.models import ProjectConfig
from app.engine.decision_engine import DecisionEngine
from app.engine.tradeoff_engine import TradeoffEngine

def test_generate_decisions_and_adrs():
    d_engine = DecisionEngine()
    cfg = ProjectConfig(
        architecture=ArchitectureStyle.MICROSERVICES,
        database=DatabaseType.POSTGRESQL,
        cache=CacheType.REDIS
    )
    decisions = d_engine.generate_decisions(cfg)
    adrs = d_engine.generate_adrs(cfg)
    assert len(decisions) >= 3
    assert len(adrs) >= 2

def test_generate_tradeoff_alternatives():
    t_engine = TradeoffEngine()
    cfg = ProjectConfig(architecture=ArchitectureStyle.MICROSERVICES)
    alternatives = t_engine.generate_alternatives(cfg)
    assert len(alternatives) >= 1
    assert all(a.style != ArchitectureStyle.MICROSERVICES for a in alternatives)
