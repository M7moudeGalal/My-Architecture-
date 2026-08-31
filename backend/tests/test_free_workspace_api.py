from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_free_workspace_analyze_endpoint():
    payload = {
        "nodes": [
            {"id": "node-1", "name": "Web Client", "category": "client", "technology": "React"},
            {"id": "node-2", "name": "API Gateway", "category": "gateway", "technology": "Kong"},
            {"id": "node-3", "name": "Order Service", "category": "service", "technology": "FastAPI"},
            {"id": "node-4", "name": "PostgreSQL DB", "category": "database", "technology": "PostgreSQL"},
        ],
        "edges": [
            {"id": "edge-1", "source": "node-1", "target": "node-2", "protocol": "HTTPS"},
            {"id": "edge-2", "source": "node-2", "target": "node-3", "protocol": "REST"},
            {"id": "edge-3", "source": "node-3", "target": "node-4", "protocol": "SQL"},
        ],
        "name": "E-Commerce System",
    }

    res = client.post("/api/v1/free-workspace/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "architecture_style" in data
    assert data["identified_components"] == 4
    assert "PostgreSQL" in data["identified_technologies"] or "React" in data["identified_technologies"]
    assert "findings" in data
    assert "score_estimation" in data

def test_free_workspace_convert_endpoint():
    payload = {
        "nodes": [
            {"id": "node-app", "name": "Auth Service", "category": "service", "technology": "Go Microservice"},
            {"id": "node-db", "name": "User Database", "category": "database", "technology": "PostgreSQL"},
        ],
        "edges": [
            {"id": "edge-1", "source": "node-app", "target": "node-db", "protocol": "SQL"},
        ],
        "name": "Auth Subsystem",
    }

    res = client.post("/api/v1/free-workspace/convert", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "canonical" in data
    assert "config" in data
    assert len(data["canonical"]["graph"]["nodes"]) == 2
    assert data["canonical"]["graph"]["nodes"][0]["name"] == "Auth Service"
