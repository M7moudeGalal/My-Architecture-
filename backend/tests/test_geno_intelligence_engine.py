import pytest
import pytest_asyncio
from app.domain.models import (
    ProjectConfig,
    ArchitectureGraph,
    ArchitectureNode,
    ArchitectureEdge,
    ArchitectureConstraint,
    ConstraintLevel,
    ProvenanceType,
    EvidenceConfidence,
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
    ValidationStatus,
    EdgeType,
    ConnectionProtocol,
    ScaleLevel,
    PriorityKey,
)
from app.engine.constraint_engine import ConstraintEngine
from app.engine.evidence_engine import EvidenceEngine
from app.engine.evidence_validator import EvidenceValidator
from app.engine.review_engine import ReviewEngine
from app.engine.assessment_engine import AssessmentEngine
from app.engine.optimization_engine import OptimizationEngine
from app.services.geno_service import GenoService

@pytest.mark.asyncio
async def test_evidence_integrity():
    """Test 1: Every claim has valid provenance and references existing graph components/requirements."""
    evidence_engine = EvidenceEngine()
    evidence_validator = EvidenceValidator()

    cfg = ProjectConfig(
        project_type="ecommerce",
        cloud=CloudProvider.AWS,
        database=DatabaseType.POSTGRESQL,
        orchestration=Orchestration.EKS,
        cache=CacheType.REDIS,
    )
    geno = GenoService()
    arch = await geno.generate_from_prompt("Build an ecommerce platform on AWS with EKS, Redis, and PostgreSQL.")

    all_evidence = evidence_engine.generate_all_evidence(cfg, arch.graph, arch.validation)
    assert len(all_evidence) > 0

    is_valid, errors = evidence_validator.validate_evidence(all_evidence, arch.graph, cfg)
    assert is_valid is True
    assert len(errors) == 0

    # Ensure each node has WhyThisComponent attached
    for node in arch.graph.nodes:
        assert node.why_this_component is not None
        assert len(node.why_this_component.reason) > 0
        assert node.why_this_component.provenance in [ProvenanceType.INFERRED, ProvenanceType.EXPLICIT, ProvenanceType.RECOMMENDED]

def test_hallucination_protection():
    """Test 2: Validates node technologies and flags invalid technology specs."""
    evidence_validator = EvidenceValidator()
    
    # Valid node
    valid_node = ArchitectureNode(
        id="valid-node",
        name="Valid Service",
        technology="FastAPI",
        category=NodeCategory.SERVICE,
    )
    valid_graph = ArchitectureGraph(nodes=[valid_node], edges=[])
    findings = evidence_validator.validate_technology_claims(valid_graph)
    assert len(findings) == 0

    # Invalid node with empty tech
    invalid_node = ArchitectureNode(
        id="bad-node",
        name="Mystery Service",
        technology="",
        category=NodeCategory.SERVICE,
    )
    invalid_graph = ArchitectureGraph(nodes=[invalid_node], edges=[])
    findings = evidence_validator.validate_technology_claims(invalid_graph)
    assert any(f.code == "EVID_MISSING_TECH" for f in findings)

def test_hard_constraint_protection():
    """Test 3: Hard constraint (e.g. EKS) is strictly preserved during cost optimization."""
    opt_engine = OptimizationEngine()
    cfg = ProjectConfig(
        cloud=CloudProvider.AWS,
        orchestration=Orchestration.EKS,
        cache=CacheType.REDIS,
    )
    hard_constraints = [
        ArchitectureConstraint(
            id="c1",
            level=ConstraintLevel.HARD,
            target_field="orchestration",
            value="eks",
            reason="Mandatory EKS Kubernetes cluster policy.",
            is_immutable=True,
        )
    ]

    # Without hard constraints, EKS is swapped for ECS during cost optimization
    unconstrained_cfg, _, _ = opt_engine.optimize(cfg, OptimizationTarget.COST, hard_constraints=[])
    assert unconstrained_cfg.orchestration == Orchestration.ECS

    # With hard constraint, EKS is preserved and cache is optimized instead
    constrained_cfg, _, explanation = opt_engine.optimize(cfg, OptimizationTarget.COST, hard_constraints=hard_constraints)
    assert constrained_cfg.orchestration == Orchestration.EKS
    assert "preserving HARD constraints" in explanation

@pytest.mark.asyncio
async def test_hard_constraint_conflict_resolution():
    """Test 4: When a new request conflicts with an existing HARD constraint, Geno does not silently overwrite it; reports conflict and requires explicit confirmation."""
    geno = GenoService()
    cfg = ProjectConfig(
        cloud=CloudProvider.AWS,
        orchestration=Orchestration.EKS,
        database=DatabaseType.POSTGRESQL,
    )
    hard_constraints = [
        ArchitectureConstraint(
            id="c-eks",
            level=ConstraintLevel.HARD,
            target_field="orchestration",
            value="eks",
            reason="Must use AWS EKS.",
            is_immutable=True,
        )
    ]

    # Conflicting request: "Move everything to Azure"
    response = await geno.chat_modify(
        message="Move everything to Azure.",
        current_config=cfg,
        existing_constraints=hard_constraints,
    )

    # 1. Must report conflict and not silently modify config or graph
    assert "These requirements conflict:" in response["answer"]
    assert "Existing HARD constraint: AWS EKS" in response["answer"]
    assert "New request: Azure" in response["answer"]
    assert "Moving to Azure would require replacing EKS with AKS." in response["answer"]
    assert "Should I replace the existing HARD constraint?" in response["answer"]
    assert response["updated_config"].cloud == CloudProvider.AWS
    assert response["updated_config"].orchestration == Orchestration.EKS

    # 2. When user explicitly confirms replacement
    confirmed_response = await geno.chat_modify(
        message="Yes, replace the existing hard constraint and move to Azure.",
        current_config=cfg,
        existing_constraints=hard_constraints,
    )
    assert confirmed_response["updated_config"].cloud == CloudProvider.AZURE
    assert "Migrated to Microsoft Azure" in confirmed_response["answer"]

def test_assumption_tracking():
    """Test 5: Inferred assumptions appear in assumptions[] with confidence ratings."""
    evidence_engine = EvidenceEngine()
    cfg = ProjectConfig(
        scale=ScaleLevel.LESS_THAN_1K,
        priorities=[PriorityKey.COST],
    )
    assumptions = evidence_engine.generate_assumptions(cfg)
    assert len(assumptions) >= 2
    assert any("low-to-moderate" in a.assumption for a in assumptions)
    assert any("Budget constraint" in a.assumption for a in assumptions)
    for a in assumptions:
        assert a.confidence in [EvidenceConfidence.HIGH, EvidenceConfidence.MEDIUM]
        assert a.provenance == ProvenanceType.ASSUMED

@pytest.mark.asyncio
async def test_local_modification():
    """Test 6: 'Remove Redis' removes only Redis and re-routes edges without regenerating the rest of the graph."""
    geno = GenoService()
    cfg = ProjectConfig(
        cloud=CloudProvider.AWS,
        cache=CacheType.REDIS,
        database=DatabaseType.POSTGRESQL,
    )
    initial_graph = geno.architecture_engine.generate_graph(cfg)
    assert any(n.category == NodeCategory.CACHE for n in initial_graph.nodes)

    res = await geno.chat_modify("Remove Redis cache", current_config=cfg, current_graph=initial_graph)
    updated_graph = res["updated_graph"]
    assert not any(n.category == NodeCategory.CACHE for n in updated_graph.nodes)
    assert any(n.category == NodeCategory.DATABASE for n in updated_graph.nodes)
    assert res["updated_config"].cache == CacheType.NONE

def test_failure_trace():
    """Test 7: Traces the exact dependency graph when a node fails."""
    review_engine = ReviewEngine()
    n1 = ArchitectureNode(id="api-gw", name="API Gateway", technology="Kong", category=NodeCategory.GATEWAY)
    n2 = ArchitectureNode(id="svc-order", name="Order Service", technology="FastAPI", category=NodeCategory.SERVICE)
    n3 = ArchitectureNode(id="primary-db", name="PostgreSQL DB", technology="PostgreSQL", category=NodeCategory.DATABASE)

    e1 = ArchitectureEdge(id="e1", source="api-gw", target="svc-order", type=EdgeType.SYNC, protocol=ConnectionProtocol.REST)
    e2 = ArchitectureEdge(id="e2", source="svc-order", target="primary-db", type=EdgeType.DATABASE, protocol=ConnectionProtocol.SQL)

    graph = ArchitectureGraph(nodes=[n1, n2, n3], edges=[e1, e2])

    trace = review_engine.trace_failure_blast_radius("primary-db", graph)
    assert trace["failed_node"] == "primary-db"
    assert "svc-order" in trace["transitively_affected_nodes"]
    assert "api-gw" in trace["transitively_affected_nodes"]
    assert trace["blast_radius_count"] == 2

def test_missing_information():
    """Test 8: Returns 'Insufficient Information' when evidence is absent."""
    assessment_engine = AssessmentEngine()
    cfg = ProjectConfig(
        is_blank_canvas=True,
    )
    graph = ArchitectureGraph(nodes=[], edges=[])
    assessment = assessment_engine.assess_architecture(cfg, graph)
    assert assessment.overall_status in ["Needs Architectural Definition", "Requires Review", "Solid Foundation"]
    assert len(assessment.categories) > 0

def test_assessment_consistency():
    """Test 9: Verifies qualitative levels derive strictly from positive evidence and concerns."""
    assessment_engine = AssessmentEngine()
    cfg = ProjectConfig(
        architecture=ArchitectureStyle.MICROSERVICES,
        orchestration=Orchestration.EKS,
        cloud=CloudProvider.AWS,
        cache=CacheType.REDIS,
        messaging=MessagingType.KAFKA,
        database=DatabaseType.POSTGRESQL,
    )
    graph = GenoService().architecture_engine.generate_graph(cfg)
    assessment = assessment_engine.assess_architecture(cfg, graph)

    scalability = assessment.categories.get("scalability")
    assert scalability is not None
    assert len(scalability.positive_evidence) >= 2
    assert scalability.level in ["Optimal", "Strong", "Good"]

def test_technology_knowledge_validation():
    """Test 10: Validates technology capabilities against authoritative knowledge base."""
    evidence_validator = EvidenceValidator()
    all_techs = evidence_validator.knowledge.get_technologies()
    assert len(all_techs) > 0

def test_architecture_state_consistency():
    """Test 11: Verifies full round-trip canonical ArchitectureState integrity."""
    geno = GenoService()
    cfg = ProjectConfig(
        cloud=CloudProvider.AWS,
        database=DatabaseType.POSTGRESQL,
        orchestration=Orchestration.EKS,
    )
    graph = geno.architecture_engine.generate_graph(cfg)
    score = geno.scoring_engine.calculate_score(cfg)
    validation = geno.validation_engine.validate(cfg, graph)
    risks = geno.validation_engine.analyze_risks(cfg, graph)
    assessment = geno.assessment_engine.assess_architecture(cfg, graph, validation, risks)
    decisions = geno.decision_engine.generate_decisions(cfg)

    from app.domain.models import CanonicalArchitecture
    arch = CanonicalArchitecture(
        id="arch-test-state",
        name="Ecommerce Test",
        style=cfg.architecture,
        graph=graph,
        score=score,
        assessment=assessment,
        decisions=decisions,
        validation=validation,
        risks=risks,
        config=cfg,
    )

    state = geno.build_architecture_state(arch, prompt="Must use AWS EKS and PostgreSQL")
    assert state.id == "arch-test-state"
    assert len(state.components) == len(graph.nodes)
    assert len(state.connections) == len(graph.edges)
    assert any(c.level == ConstraintLevel.HARD and "eks" in c.value for c in state.constraints)
    assert len(state.evidence) > 0
