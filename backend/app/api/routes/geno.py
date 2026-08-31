from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from ...schemas.requests.geno import (
    GenoGenerateRequest,
    GenoAnalyzeRequest,
    GenoChatRequest,
    GenoOptimizeRequest,
    GenoMigrateRequest,
    GenoReviewRequest,
)
from ...schemas.responses.geno import (
    GenoGenerateResponse,
    GenoChatResponse,
    GenoMetadata,
)
from ...domain.models import ProjectConfig, ArchitectureGraph
from ...services.geno_service import geno_service
from ...services.document_service import document_service
from ...utils.mermaid import generate_mermaid_diagram

router = APIRouter(prefix="/geno", tags=["Geno AI"])

@router.post(
    "/generate",
    response_model=GenoGenerateResponse,
    summary="Generate Architecture from Natural Language Prompt",
    description="Transforms plain-English requirements into a canonical, scored, and validated distributed architecture graph.",
)
async def generate_architecture_from_prompt(req: GenoGenerateRequest):
    try:
        canonical = await geno_service.generate_from_prompt(req.prompt)
        mermaid_dsl = generate_mermaid_diagram(canonical.graph)

        return GenoGenerateResponse(
            id=canonical.id,
            geno=GenoMetadata(
                mode="architect",
                model=canonical.metadata.get("ai_model", "gpt-4o"),
                provider=canonical.metadata.get("ai_provider", "openai"),
                fallback_used=canonical.metadata.get("fallback_used", False),
            ),
            requirements={"prompt": req.prompt},
            architecture=canonical.graph,
            graph=canonical.graph,
            score=canonical.score,
            assessment=canonical.assessment,
            decisions=canonical.decisions,
            adrs=canonical.adrs,
            validation=canonical.validation,
            risks=canonical.risks,
            alternatives=canonical.alternatives,
            config=canonical.config,
            assumptions=canonical.assumptions,
            confidence=canonical.confidence,
            mermaid=mermaid_dsl,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "GENO_GENERATION_ERROR", "message": str(e)})

@router.post("/chat", response_model=GenoChatResponse, summary="Conversational Architecture Modification & Q&A")
async def geno_chat(req: GenoChatRequest):
    try:
        res = await geno_service.chat_modify(
            message=req.message,
            current_config=req.current_config,
            current_graph=req.current_graph,
        )
        return GenoChatResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=500, detail={"code": "GENO_CHAT_ERROR", "message": str(e)})

@router.post("/optimize", summary="Optimize Architecture for Cost, Scalability, or Performance")
async def geno_optimize(req: GenoOptimizeRequest):
    new_cfg, diff, explanation = geno_service.optimization_engine.optimize(req.current_config, req.target)
    graph = geno_service.architecture_engine.generate_graph(new_cfg)
    score = geno_service.scoring_engine.calculate_score(new_cfg)
    validation = geno_service.validation_engine.validate(new_cfg, graph)
    return {
        "optimized_config": new_cfg,
        "graph": graph,
        "score": score,
        "validation": validation,
        "diff": diff,
        "explanation": explanation,
    }

@router.post("/migrate", summary="Migrate Architecture Cloud Provider")
async def geno_migrate(req: GenoMigrateRequest):
    new_cfg, diff, steps, risks = geno_service.migration_engine.migrate_cloud(req.current_config, req.target_cloud)
    graph = geno_service.architecture_engine.generate_graph(new_cfg)
    score = geno_service.scoring_engine.calculate_score(new_cfg)
    validation = geno_service.validation_engine.validate(new_cfg, graph)
    return {
        "migrated_config": new_cfg,
        "graph": graph,
        "score": score,
        "validation": validation,
        "diff": diff,
        "migration_steps": steps,
        "migration_risks": risks,
    }

@router.post("/analyze-document", summary="Analyze Uploaded Diagram / Document")
async def geno_analyze_document(file: UploadFile = File(...)):
    content = await file.read()
    res = await document_service.analyze_document_bytes(file.filename or "diagram.png", content)
    return res
