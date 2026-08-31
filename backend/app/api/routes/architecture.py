from fastapi import APIRouter, HTTPException
from ...schemas.requests.architecture import (
    ArchitectureGenerateRequest,
    RegenerateRequest,
    ValidateRequest,
    DiffRequest,
)
from ...schemas.responses.architecture import (
    ArchitectureResponse,
    RegenerateResponse,
)
from ...schemas.responses.validation import ValidationResponse
from ...schemas.responses.diff import DiffResponse
from ...services.architecture_service import architecture_service
from ...utils.mermaid import generate_mermaid_diagram

router = APIRouter(prefix="/architecture", tags=["Architecture"])

@router.post("/generate", response_model=ArchitectureResponse, summary="Generate Architecture from Structured Config")
async def generate_architecture(req: ArchitectureGenerateRequest):
    try:
        res = architecture_service.generate(req)
        mermaid_dsl = generate_mermaid_diagram(res.graph)
        return ArchitectureResponse(
            id=res.id,
            graph=res.graph,
            score=res.score,
            assessment=res.assessment,
            decisions=res.decisions,
            validation=res.validation,
            alternatives=res.alternatives,
            config=res.config,
            mermaid=mermaid_dsl,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "ARCHITECTURE_GEN_ERROR", "message": str(e)})

@router.post("/regenerate", response_model=RegenerateResponse, summary="Regenerate Architecture with Diff")
async def regenerate_architecture(req: RegenerateRequest):
    try:
        res = architecture_service.regenerate(req.current_config, req.changed_keys)
        mermaid_dsl = generate_mermaid_diagram(res.graph)
        return RegenerateResponse(
            graph=res.graph,
            score=res.score,
            assessment=res.assessment,
            decisions=res.decisions,
            validation=res.validation,
            diff=res.diff,
            mermaid=mermaid_dsl,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "REGENERATE_ERROR", "message": str(e)})

@router.post("/validate", response_model=ValidationResponse, summary="Validate Architecture")
async def validate_architecture(req: ValidateRequest):
    try:
        res = architecture_service.validate(req.config, req.graph)
        return ValidationResponse(validation=res)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "VALIDATION_ERROR", "message": str(e)})


from ...engine.connection_compatibility_engine import ConnectionCompatibilityEngine
from ...engine.graph_validation_engine import GraphValidationEngine
from ...schemas.requests.free_workspace import (
    ValidateConnectionRequest,
    ValidateGraphRequest,
    SimulateFailureRequest,
    SimulateScaleRequest,
)

conn_engine = ConnectionCompatibilityEngine()
graph_engine = GraphValidationEngine()


@router.post("/validate-connection", summary="Validate single connection compatibility")
async def arch_validate_connection(req: ValidateConnectionRequest):
    try:
        return conn_engine.validate_connection(
            source=req.source.model_dump(),
            target=req.target.model_dump(),
            protocol=req.protocol,
            direction=req.direction or "outbound",
            is_user_override=bool(req.is_user_override),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "CONNECTION_VALIDATION_ERROR", "message": str(e)})


@router.post("/validate-graph", summary="Validate complete architecture graph")
async def arch_validate_graph(req: ValidateGraphRequest):
    try:
        return graph_engine.validate_graph(
            nodes=[n.model_dump() for n in req.nodes],
            edges=[e.model_dump() for e in req.edges],
            project_config=req.project_config,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "GRAPH_VALIDATION_ERROR", "message": str(e)})


@router.post("/diff", response_model=DiffResponse, summary="Calculate Visual and Structural Graph Diff")
async def diff_architecture(req: DiffRequest):
    try:
        res = architecture_service.diff(req.graph_a, req.graph_b)
        return DiffResponse(diff=res)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "DIFF_ERROR", "message": str(e)})
