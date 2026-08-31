import pytest
from app.domain.models import ProjectConfig
from app.services.geno_service import geno_service

@pytest.mark.asyncio
async def test_geno_chat_greeting():
    cfg = ProjectConfig(architecture="microservices", cloud="aws")
    res = await geno_service.chat_modify("Hi", current_config=cfg)
    assert "hello" in res["answer"].lower() or "geno ai" in res["answer"].lower()
    assert res["updated_graph"] is not None

@pytest.mark.asyncio
async def test_geno_chat_remove_eks():
    cfg = ProjectConfig(orchestration="eks", architecture="microservices")
    res = await geno_service.chat_modify("can you remove the EKS", current_config=cfg)
    assert "removed" in res["answer"].lower() or "eks" in res["answer"].lower()
    assert res["diff"] is not None
    # Verify EKS node is not in updated graph
    node_ids = [n.id for n in res["updated_graph"].nodes]
    assert not any("cluster-eks" in nid for nid in node_ids)

@pytest.mark.asyncio
async def test_geno_chat_add_payment_service():
    cfg = ProjectConfig(architecture="microservices", cloud="aws")
    res = await geno_service.chat_modify("can you add a payment processing service", current_config=cfg)
    assert "payment" in res["answer"].lower()
    assert res["diff"] is not None
    node_ids = [n.id for n in res["updated_graph"].nodes]
    assert any("payment" in nid for nid in node_ids)

@pytest.mark.asyncio
async def test_geno_chat_switch_db():
    cfg = ProjectConfig(database="postgresql")
    res = await geno_service.chat_modify("switch database to MongoDB", current_config=cfg)
    assert "mongodb" in res["answer"].lower()
    assert res["diff"] is not None

@pytest.mark.asyncio
async def test_geno_chat_cost_reduction():
    cfg = ProjectConfig(orchestration="eks", architecture="microservices")
    res = await geno_service.chat_modify("Make this architecture much cheaper for a small budget", current_config=cfg)
    assert "cost" in res["answer"].lower() or "cheaper" in res["answer"].lower() or "optimized" in res["answer"].lower()
    assert res["diff"] is not None
    assert len(res["architecture_changes"]) >= 1

@pytest.mark.asyncio
async def test_geno_chat_cloud_migration():
    cfg = ProjectConfig(cloud="aws", orchestration="eks")
    res = await geno_service.chat_modify("Migrate this whole system to Google Cloud Platform GCP", current_config=cfg)
    assert "google" in res["answer"].lower() or "gcp" in res["answer"].lower()
    assert res["diff"] is not None

@pytest.mark.asyncio
async def test_geno_chat_q_and_a_fallback():
    cfg = ProjectConfig(architecture="microservices", cloud="aws")
    res = await geno_service.chat_modify("Why did you choose PostgreSQL instead of MongoDB?", current_config=cfg)
    assert len(res["answer"]) >= 10
    assert res["updated_graph"] is not None
