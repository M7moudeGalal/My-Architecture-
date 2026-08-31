import pytest
from app.domain.enums import ProjectType, ArchitectureStyle, ScaleLevel, CloudProvider, DatabaseType, PriorityKey
from app.domain.models import ProjectConfig
from app.engine.requirement_engine import RequirementEngine

def test_normalize_auto_resolutions():
    engine = RequirementEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.ECOMMERCE,
        scale=ScaleLevel.MORE_THAN_1M,
        architecture=ArchitectureStyle.AUTO,
        database=DatabaseType.AUTO,
        cloud=CloudProvider.AWS,
        priorities=[PriorityKey.SCALABILITY]
    )
    norm = engine.normalize_config(cfg)
    assert norm.architecture in [ArchitectureStyle.MICROSERVICES, ArchitectureStyle.EVENT_DRIVEN]
    assert norm.database == DatabaseType.POSTGRESQL

def test_normalize_low_scale_simplicity():
    engine = RequirementEngine()
    cfg = ProjectConfig(
        project_type=ProjectType.SAAS,
        scale=ScaleLevel.LESS_THAN_1K,
        architecture=ArchitectureStyle.AUTO,
        priorities=[PriorityKey.SIMPLICITY, PriorityKey.COST]
    )
    norm = engine.normalize_config(cfg)
    assert norm.architecture == ArchitectureStyle.MODULAR_MONOLITH

def test_extract_from_fintech_prompt():
    engine = RequirementEngine()
    prompt = "Build a sub-millisecond crypto trading platform for 2 million users on AWS with Kafka and Redis."
    res = engine.extract_from_prompt(prompt)
    assert res.config.project_type in [ProjectType.FINTECH, ProjectType.CRYPTO_EXCHANGE]
    assert res.config.scale == ScaleLevel.MORE_THAN_1M
    assert res.config.cloud == CloudProvider.AWS
    assert res.config.cache.value == "redis"
    assert res.config.messaging.value == "kafka"
    assert len(res.explicit_requirements) >= 1

def test_extract_from_food_delivery_prompt():
    engine = RequirementEngine()
    prompt = "Create a food delivery app with driver dispatch on GCP with MongoDB."
    res = engine.extract_from_prompt(prompt)
    assert res.config.project_type == ProjectType.FOOD_DELIVERY
    assert res.config.cloud == CloudProvider.GCP
    assert res.config.database.value == "mongodb"
