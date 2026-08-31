import pytest
from app.knowledge.loader import knowledge_loader

def test_knowledge_loader_technologies():
    techs = knowledge_loader.get_technologies()
    assert len(techs) >= 8
    tech_ids = [t.id for t in techs]
    assert "postgresql" in tech_ids
    assert "redis" in tech_ids
    assert "kafka" in tech_ids
    assert "eks" in tech_ids

def test_knowledge_loader_clouds():
    clouds = knowledge_loader.get_clouds()
    assert len(clouds) >= 3
    cloud_ids = [c.id for c in clouds]
    assert "aws" in cloud_ids
    assert "gcp" in cloud_ids
    assert "azure" in cloud_ids

def test_knowledge_loader_patterns():
    patterns = knowledge_loader.get_architecture_patterns()
    assert len(patterns) >= 4
    pattern_ids = [p["id"] for p in patterns]
    assert "microservices" in pattern_ids
    assert "modular_monolith" in pattern_ids
    assert "serverless" in pattern_ids

def test_knowledge_loader_rules():
    compat = knowledge_loader.get_compatibility_rules()
    scoring = knowledge_loader.get_scoring_rules()
    sec = knowledge_loader.get_security_rules()
    assert len(compat) >= 3
    assert "style_matrix" in scoring
    assert len(sec) >= 2

def test_knowledge_loader_domain_templates():
    template = knowledge_loader.get_domain_template("fintech")
    assert template is not None
    assert "domains" in template
    assert len(template["domains"]) >= 4
