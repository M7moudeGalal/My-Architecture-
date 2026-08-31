import io
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert "name" in data
    assert "author" in data

def test_health_endpoint():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"

def test_technologies_endpoint():
    res = client.get("/api/v1/technologies")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 8

def test_clouds_endpoint():
    res = client.get("/api/v1/clouds")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 3

def test_architecture_patterns_endpoint():
    res = client.get("/api/v1/architecture-patterns")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 4

def test_architecture_generate_endpoint():
    payload = {
        "projectType": "ecommerce",
        "scale": "100K-1M",
        "traffic": "high",
        "architecture": "microservices",
        "database": "postgresql",
        "cloud": "aws",
        "cache": "redis",
        "messaging": "kafka",
        "priorities": ["scalability", "performance"]
    }
    res = client.post("/api/v1/architecture/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "id" in data
    assert "graph" in data
    assert "score" in data
    assert len(data["graph"]["nodes"]) >= 5

def test_legacy_architecture_generate_compatibility():
    """Verify frontend compatibility route /api/architecture/generate works."""
    payload = {
        "projectType": "fintech",
        "scale": "10K-100K",
        "architecture": "modular_monolith",
        "database": "postgresql",
        "cloud": "aws"
    }
    res = client.post("/api/architecture/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "graph" in data
    assert "score" in data

def test_architecture_regenerate_endpoint():
    payload = {
        "current_config": {
            "projectType": "saas",
            "scale": "10K-100K",
            "architecture": "modular_monolith",
            "database": "postgresql",
            "cloud": "aws"
        },
        "changed_keys": {
            "architecture": "microservices"
        }
    }
    res = client.post("/api/v1/architecture/regenerate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "diff" in data

def test_architecture_validate_endpoint():
    payload = {
        "config": {
            "projectType": "ecommerce",
            "scale": "100K-1M",
            "architecture": "microservices",
            "auth": "none"
        }
    }
    res = client.post("/api/v1/architecture/validate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "validation" in data
    assert len(data["validation"]["conflicts"]) >= 1

def test_architecture_diff_endpoint():
    payload = {
        "graph_a": {
            "nodes": [{"id": "node-1", "name": "App Service", "technology": "FastAPI", "category": "service", "layer": 1, "status": "valid"}],
            "edges": []
        },
        "graph_b": {
            "nodes": [
                {"id": "node-1", "name": "App Service", "technology": "Node.js", "category": "service", "layer": 1, "status": "valid"},
                {"id": "node-2", "name": "Cache", "technology": "Redis", "category": "cache", "layer": 2, "status": "valid"}
            ],
            "edges": []
        }
    }
    res = client.post("/api/v1/architecture/diff", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert len(data["diff"]["added"]) == 1
    assert len(data["diff"]["changed"]) == 1

def test_geno_generate_endpoint():
    payload = {
        "prompt": "Design a high-scale healthcare telehealth platform on AWS with PostgreSQL and Redis."
    }
    res = client.post("/api/v1/geno/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "id" in data
    assert "geno" in data
    assert "graph" in data
    assert "score" in data
    assert "decisions" in data
    assert "mermaid" in data

def test_geno_chat_endpoint():
    payload = {
        "message": "Make it cheaper by reducing cluster costs",
        "current_config": {
            "projectType": "ecommerce",
            "architecture": "microservices",
            "orchestration": "eks",
            "cloud": "aws"
        }
    }
    res = client.post("/api/v1/geno/chat", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "answer" in data

def test_geno_optimize_endpoint():
    payload = {
        "current_config": {
            "projectType": "ecommerce",
            "architecture": "modular_monolith",
            "cloud": "aws"
        },
        "target": "scalability"
    }
    res = client.post("/api/v1/geno/optimize", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "optimized_config" in data
    assert "diff" in data

def test_geno_migrate_endpoint():
    payload = {
        "current_config": {
            "projectType": "ecommerce",
            "cloud": "aws",
            "orchestration": "eks"
        },
        "target_cloud": "azure"
    }
    res = client.post("/api/v1/geno/migrate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["migrated_config"]["cloud"] == "azure"
    assert len(data["migration_steps"]) >= 3

def test_geno_analyze_document_endpoint():
    file_content = b'{"project_type": "fintech", "architecture": "event_driven"}'
    files = {"file": ("architecture.json", io.BytesIO(file_content), "application/json")}
    res = client.post("/api/v1/geno/analyze-document", files=files)
    assert res.status_code == 200
    data = res.json()
    assert "architecture_style" in data

