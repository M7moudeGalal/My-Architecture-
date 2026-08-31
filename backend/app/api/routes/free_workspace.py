import logging
import uuid
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any

from ...schemas.requests.free_workspace import (
    FreeWorkspaceAnalyzeRequest,
    FreeWorkspaceConvertRequest,
    FreeWorkspaceGenerateRequest,
)
from ...schemas.responses.free_workspace import (
    FreeWorkspaceAnalyzeResponse,
    FreeWorkspaceConvertResponse,
    FindingItem,
    ScoreEstimation,
)
from ...domain.models import (
    ProjectConfig,
    ArchitectureNode,
    ArchitectureEdge,
    ArchitectureGraph,
    CanonicalArchitecture,
)
from ...services.geno_service import geno_service

from ...domain.enums import (
    ConnectionProtocol,
    ProjectType,
    ScaleLevel,
    ArchitectureStyle,
    DatabaseType,
    CloudProvider,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/free-workspace", tags=["Free Workspace"])

def normalize_protocol(p: Optional[str]) -> ConnectionProtocol:
    if not p:
        return ConnectionProtocol.REST
    low = p.lower()
    if "sql" in low:
        return ConnectionProtocol.SQL
    if "grpc" in low:
        return ConnectionProtocol.GRPC
    if "graphql" in low:
        return ConnectionProtocol.GRAPHQL
    if "kafka" in low:
        return ConnectionProtocol.KAFKA
    if "nats" in low:
        return ConnectionProtocol.NATS
    if "amqp" in low or "rabbit" in low:
        return ConnectionProtocol.AMQP
    if "redis" in low or "cache" in low:
        return ConnectionProtocol.REDIS_RESP
    if "s3" in low or "storage" in low or "blob" in low:
        return ConnectionProtocol.S3_API
    if "vector" in low or "knn" in low or "pinecone" in low:
        return ConnectionProtocol.VECTOR_KNN
    if "ws" in low or "socket" in low:
        return ConnectionProtocol.WSS
    if "sse" in low or "event" in low:
        return ConnectionProtocol.SSE
    if "https" in low or "tls" in low:
        return ConnectionProtocol.HTTPS
    return ConnectionProtocol.REST

@router.post("/analyze", response_model=FreeWorkspaceAnalyzeResponse, summary="Analyze Free Workspace Diagram")
async def analyze_free_workspace(req: FreeWorkspaceAnalyzeRequest):
    try:
        nodes = req.nodes
        edges = req.edges

        tech_list = list(set([n.technology or n.name for n in nodes if n.technology or n.name]))

        has_db = any(n.category == "database" for n in nodes)
        has_cache = any(n.category == "cache" for n in nodes)
        has_queue = any(n.category == "queue" for n in nodes)
        has_gw = any(n.category in ("gateway", "loadbalancer") for n in nodes)
        has_auth = any(n.category == "auth" for n in nodes)

        findings: List[FindingItem] = []

        if has_db and not has_cache and len(nodes) >= 4:
            findings.append(
                FindingItem(
                    type="bottleneck",
                    title="Database Direct Read Contention",
                    description="No in-memory caching tier detected. Heavy read queries could saturate database IOPS.",
                )
            )

        if len(nodes) > 5 and not has_queue:
            findings.append(
                FindingItem(
                    type="recommendation",
                    title="Synchronous Cascading Latency Risk",
                    description="Consider introducing an event broker (e.g. Kafka/SQS) for non-blocking asynchronous event processing.",
                )
            )

        if not has_gw and len(nodes) > 3:
            findings.append(
                FindingItem(
                    type="spof",
                    title="Direct Public Ingress Exposure",
                    description="Backend microservices are directly exposed to clients. An API Gateway should terminate SSL and enforce rate limits.",
                )
            )

        if not has_auth and len(nodes) > 3:
            findings.append(
                FindingItem(
                    type="security",
                    title="Missing Centralized Identity Provider",
                    description="No dedicated Authentication/OAuth2 service found. Recommend centralized token verification.",
                )
            )

        if not findings:
            findings.append(
                FindingItem(
                    type="recommendation",
                    title="Clean Distributed Architecture Baseline",
                    description="Topology follows standard tier separation and service autonomy principles.",
                )
            )

        style = "Event-Driven Microservices" if has_queue else "Layered Microservices" if has_gw else "3-Tier Architecture"

        return FreeWorkspaceAnalyzeResponse(
            architecture_style=style,
            identified_components=len(nodes),
            identified_technologies=tech_list,
            findings=findings,
            score_estimation=ScoreEstimation(
                scalability=88 if (has_queue and has_cache) else 75 if has_cache else 65,
                performance=85 if has_cache else 70,
                security=86 if (has_gw and has_auth) else 70,
                cost=82,
            ),
        )
    except Exception as e:
        logger.error(f"Free workspace analysis error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail={"code": "ANALYSIS_ERROR", "message": str(e)})

@router.post("/convert", response_model=FreeWorkspaceConvertResponse, summary="Convert Free Diagram to Canonical ArchitectureState")
async def convert_free_workspace(req: FreeWorkspaceConvertRequest):
    try:
        nodes = req.nodes
        edges = req.edges

        # Convert to domain ArchitectureNodes
        domain_nodes = [
            ArchitectureNode(
                id=n.id,
                name=n.name,
                category=n.category or "service",
                technology=n.technology or n.name,
                role=n.name,
                description=f"{n.name} component in architecture",
                responsibilities=[f"Handles {n.name} workload"],
                position=n.position or {"x": 0.0, "y": 0.0},
                deployment=n.deployment or "Container",
                environment=n.environment or "production",
                status="valid",
            )
            for n in nodes
            if n.category not in ("container", "annotation")
        ]

        domain_edges = [
            ArchitectureEdge(
                id=e.id,
                source=e.source,
                target=e.target,
                type="async" if e.protocol in ("Kafka", "Event") else "sync",
                protocol=normalize_protocol(e.protocol),
                label=e.label or e.protocol or "REST",
                description=f"{e.source} -> {e.target}",
            )
            for e in edges
        ]

        graph = ArchitectureGraph(
            id=f"converted-{req.name.lower().replace(' ', '-')}",
            name=req.name,
            style="microservices",
            cloud="aws",
            nodes=domain_nodes,
            edges=domain_edges,
        )

        config = ProjectConfig(
            project_type=ProjectType.SAAS,
            scale=ScaleLevel.FROM_10K_100K,
            architecture=ArchitectureStyle.MICROSERVICES,
            database=DatabaseType.POSTGRESQL,
            cloud=CloudProvider.AWS,
        )

        score = geno_service.scoring_engine.calculate_score(config)
        validation = geno_service.validation_engine.validate(config, graph)
        risks = geno_service.validation_engine.analyze_risks(config, graph)
        assessment = geno_service.assessment_engine.assess_architecture(config, graph, validation, risks)
        decisions = geno_service.decision_engine.generate_decisions(config)
        adrs = geno_service.decision_engine.generate_adrs(config)

        canonical = CanonicalArchitecture(
            id=f"converted-{uuid.uuid4().hex[:8]}",
            name=req.name,
            style=config.architecture,
            layers=["Client", "Gateway", "Services", "Data & Storage"],
            graph=graph,
            score=score,
            assessment=assessment,
            decisions=decisions,
            adrs=adrs,
            validation=validation,
            risks=risks,
            alternatives=[],
            config=config,
            confidence=0.9,
        )
        return FreeWorkspaceConvertResponse(canonical=canonical, config=config)
    except Exception as e:
        logger.error(f"Free workspace conversion error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail={"code": "CONVERSION_ERROR", "message": str(e)})


# -------------------------------------------------------------
# Logical Architecture Validation Endpoints
# -------------------------------------------------------------
from ...engine.connection_compatibility_engine import ConnectionCompatibilityEngine
from ...engine.graph_validation_engine import GraphValidationEngine
from ...schemas.requests.free_workspace import (
    ValidateConnectionRequest,
    ValidateGraphRequest,
    SimulateFailureRequest,
    SimulateScaleRequest,
)

connection_engine = ConnectionCompatibilityEngine()
graph_validation_engine = GraphValidationEngine()


@router.post("/validate-connection", summary="Validate single connection compatibility deterministically")
async def validate_connection(req: ValidateConnectionRequest):
    try:
        source_dict = req.source.model_dump()
        target_dict = req.target.model_dump()
        result = connection_engine.validate_connection(
            source=source_dict,
            target=target_dict,
            protocol=req.protocol,
            direction=req.direction or "outbound",
            is_user_override=bool(req.is_user_override),
        )
        return result
    except Exception as e:
        logger.error(f"Connection validation error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail={"code": "CONNECTION_VALIDATION_ERROR", "message": str(e)})


@router.post("/validate-graph", summary="Perform deterministic logical architecture graph validation")
async def validate_graph(req: ValidateGraphRequest):
    try:
        nodes_dict = [n.model_dump() for n in req.nodes]
        edges_dict = [e.model_dump() for e in req.edges]
        result = graph_validation_engine.validate_graph(
            nodes=nodes_dict,
            edges=edges_dict,
            project_config=req.project_config,
        )
        return result
    except Exception as e:
        logger.error(f"Graph validation error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail={"code": "GRAPH_VALIDATION_ERROR", "message": str(e)})


@router.post("/simulate-failure", summary="Simulate component outage blast radius")
async def simulate_failure(req: SimulateFailureRequest):
    try:
        nodes_dict = [n.model_dump() for n in req.nodes]
        edges_dict = [e.model_dump() for e in req.edges]
        result = graph_validation_engine.simulate_failure(
            target_component_name=req.target_component,
            nodes=nodes_dict,
            edges=edges_dict,
        )
        return result
    except Exception as e:
        logger.error(f"Failure simulation error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail={"code": "FAILURE_SIMULATION_ERROR", "message": str(e)})


@router.post("/simulate-scale", summary="Simulate 10x traffic bottlenecks across topology")
async def simulate_scale(req: SimulateScaleRequest):
    try:
        nodes_dict = [n.model_dump() for n in req.nodes]
        edges_dict = [e.model_dump() for e in req.edges]
        result = graph_validation_engine.simulate_scale(
            scale_factor=req.scale_factor or "10x",
            nodes=nodes_dict,
            edges=edges_dict,
        )
        return result
    except Exception as e:
        logger.error(f"Scale simulation error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail={"code": "SCALE_SIMULATION_ERROR", "message": str(e)})

