import pytest
from app.domain.enums import ArchitectureStyle, PriorityKey, CacheType, MessagingType
from app.domain.models import ProjectConfig
from app.engine.scoring_engine import ScoringEngine

def test_scoring_microservices_high_scale():
    engine = ScoringEngine()
    cfg = ProjectConfig(
        architecture=ArchitectureStyle.MICROSERVICES,
        cache=CacheType.REDIS,
        messaging=MessagingType.KAFKA,
        priorities=[PriorityKey.SCALABILITY, PriorityKey.PERFORMANCE]
    )
    score = engine.calculate_score(cfg)
    assert score.overall >= 80
    assert score.metrics.scalability >= 90
    assert score.metrics.performance >= 85

def test_scoring_cost_priority_modular_monolith():
    engine = ScoringEngine()
    cfg = ProjectConfig(
        architecture=ArchitectureStyle.MODULAR_MONOLITH,
        priorities=[PriorityKey.COST, PriorityKey.SIMPLICITY]
    )
    score = engine.calculate_score(cfg)
    assert score.metrics.cost >= 85
    assert score.metrics.complexity >= 85
