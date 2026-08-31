import pytest
from app.domain.models import (
    ProjectConfig,
    ArchitectureGraph,
    ArchitectureNode,
    ArchitectureEdge,
)
from app.domain.enums import (
    ArchitectureStyle,
    CloudProvider,
    DatabaseType,
    Orchestration,
    CacheType,
    MessagingType,
    NodeCategory,
    OptimizationTarget,
    EdgeType,
    ConnectionProtocol,
)
from app.services.geno_service import GenoService

@pytest.fixture
def geno_service():
    return GenoService()

@pytest.fixture
def base_config_with_postgres_redis():
    return ProjectConfig(
        architecture=ArchitectureStyle.MICROSERVICES,
        cloud=CloudProvider.AWS,
        database=DatabaseType.POSTGRESQL,
        orchestration=Orchestration.EKS,
        cache=CacheType.REDIS,
        messaging=MessagingType.KAFKA,
    )

@pytest.fixture
def base_config_without_redis():
    return ProjectConfig(
        architecture=ArchitectureStyle.MICROSERVICES,
        cloud=CloudProvider.AWS,
        database=DatabaseType.POSTGRESQL,
        orchestration=Orchestration.EKS,
        cache=CacheType.NONE,
        messaging=MessagingType.KAFKA,
    )

@pytest.mark.asyncio
async def test_a_why_did_you_choose_this_architecture(geno_service, base_config_with_postgres_redis):
    """
    Test A: 'Why did you choose this architecture?'
    Expected: Evidence from actual architecture and requirements. Not generic architecture advice.
    """
    graph = geno_service.architecture_engine.generate_graph(base_config_with_postgres_redis)
    res = await geno_service.chat_modify(
        message="Why did you choose this architecture?",
        current_config=base_config_with_postgres_redis,
        current_graph=graph,
    )

    answer = res["answer"]
    # Must reference actual state
    assert "CURRENT STATE:" in answer
    assert "Microservices" in answer
    assert "AWS" in answer
    assert "PostgreSQL" in answer
    assert "EVIDENCE & REQUIREMENT ALIGNMENT:" in answer
    assert "TRADEOFFS:" in answer
    assert "UNKNOWN:" in answer

    # Generic advice like canary deployments or distributed tracing must NOT be claimed as current state
    assert "Canary deployments active" not in answer
    assert "Distributed tracing active" not in answer

@pytest.mark.asyncio
async def test_b_why_postgresql(geno_service, base_config_with_postgres_redis):
    """
    Test B: 'Why PostgreSQL?'
    Expected: Evidence-backed explanation. No invented IOPS thresholds (e.g. '80% write IOPS') or unconfigured features.
    """
    graph = geno_service.architecture_engine.generate_graph(base_config_with_postgres_redis)
    res = await geno_service.chat_modify(
        message="Why PostgreSQL?",
        current_config=base_config_with_postgres_redis,
        current_graph=graph,
    )

    answer = res["answer"]
    assert "PostgreSQL" in answer
    assert "CURRENT STATE:" in answer
    assert "EVIDENCE:" in answer
    assert "CURRENT SCALING & REPLICATION STRATEGY:" in answer
    assert "RECOMMENDATION:" in answer

    # Must NOT invent operational metrics or claims of WAL archiving/daily snapshots as current state
    assert "80% write IOPS" not in answer
    assert "WAL archiving is configured" not in answer
    assert "Daily snapshots are configured" not in answer

@pytest.mark.asyncio
async def test_c_make_it_cheaper(geno_service, base_config_with_postgres_redis):
    """
    Test C: 'Make it cheaper.'
    Expected: Qualitative cost impact. No fabricated percentage savings (e.g. '35% - 45%').
    """
    graph = geno_service.architecture_engine.generate_graph(base_config_with_postgres_redis)
    res = await geno_service.chat_modify(
        message="Make it cheaper.",
        current_config=base_config_with_postgres_redis,
        current_graph=graph,
    )

    answer = res["answer"]
    assert "Exact savings: Insufficient Information." in answer
    assert "QUALITATIVE COST IMPACT:" in answer
    assert "35% - 45%" not in answer
    assert "35%" not in answer

@pytest.mark.asyncio
async def test_d_remove_redis_when_present_and_absent(geno_service, base_config_with_postgres_redis, base_config_without_redis):
    """
    Test D: 'Remove Redis.'
    - If Redis exists: Actually remove it from graph and state.
    - If Redis does not exist: Return COMPONENT_NOT_FOUND. Never claim successful removal when the node does not exist.
    """
    # 1. When Redis EXISTS in graph
    graph_with_redis = geno_service.architecture_engine.generate_graph(base_config_with_postgres_redis)
    assert any(n.category == NodeCategory.CACHE for n in graph_with_redis.nodes)

    res_present = await geno_service.chat_modify(
        message="Remove Redis.",
        current_config=base_config_with_postgres_redis,
        current_graph=graph_with_redis,
    )
    assert res_present["success"] is True
    assert res_present["updated_config"].cache == CacheType.NONE
    assert not any(n.category == NodeCategory.CACHE for n in res_present["updated_graph"].nodes)
    assert len(res_present["architecture_changes"]) > 0

    # 2. When Redis DOES NOT EXIST in graph
    graph_without_redis = geno_service.architecture_engine.generate_graph(base_config_without_redis)
    assert not any(n.category == NodeCategory.CACHE for n in graph_without_redis.nodes)

    res_absent = await geno_service.chat_modify(
        message="Remove Redis.",
        current_config=base_config_without_redis,
        current_graph=graph_without_redis,
    )
    assert res_absent["success"] is False
    assert res_absent["error"] == "COMPONENT_NOT_FOUND"
    assert "not present in the current architecture" in res_absent["answer"]
    assert len(res_absent["architecture_changes"]) == 0

@pytest.mark.asyncio
async def test_e_why_is_redis_here_when_absent(geno_service, base_config_without_redis):
    """
    Test E: 'Why is Redis here?'
    If Redis does not exist: Return 'Redis is not present in the current architecture.' Do not fabricate Redis evidence.
    """
    graph_without_redis = geno_service.architecture_engine.generate_graph(base_config_without_redis)
    res = await geno_service.chat_modify(
        message="Why is Redis here?",
        current_config=base_config_without_redis,
        current_graph=graph_without_redis,
    )
    assert "Redis is not present in the current architecture." in res["answer"]

@pytest.mark.asyncio
async def test_f_what_happens_if_redis_fails_when_absent(geno_service, base_config_without_redis):
    """
    Test F: 'What happens if Redis fails?'
    If Redis does not exist: Return 'Redis is not present in the current architecture.' Do not perform failure analysis on nonexistent component.
    """
    graph_without_redis = geno_service.architecture_engine.generate_graph(base_config_without_redis)
    res = await geno_service.chat_modify(
        message="What happens if Redis fails?",
        current_config=base_config_without_redis,
        current_graph=graph_without_redis,
    )
    assert "Redis is not present in the current architecture." in res["answer"]
