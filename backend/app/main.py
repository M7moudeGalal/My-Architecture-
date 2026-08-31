import logging
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from .config.settings import settings
from .api.routes import geno, architecture, technologies, health, free_workspace

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="My Architecture & Geno AI Backend",
    description="Deterministic & AI-Powered Software Architecture Designer, Reviewer, Optimizer, and Decision Engine",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global exception on {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred during architecture synthesis.",
                "details": [str(exc)] if settings.debug else [],
            }
        },
    )

# Mount primary /api/v1 routes
app.include_router(geno.router, prefix=settings.api_prefix)
app.include_router(architecture.router, prefix=settings.api_prefix)
app.include_router(technologies.router, prefix=settings.api_prefix)
app.include_router(health.router, prefix=settings.api_prefix)
app.include_router(free_workspace.router, prefix=settings.api_prefix)

# Mount legacy compatibility routes for existing frontend (/api/architecture, /api/technologies, etc.)
app.include_router(architecture.router, prefix="/api")
app.include_router(technologies.router, prefix="/api")
app.include_router(geno.router, prefix="/api")
app.include_router(free_workspace.router, prefix="/api")

@app.get("/health", summary="Basic Health Check")
async def health_root():
    return {"status": "ok"}

@app.get("/")
async def root():
    return {
        "name": "My Architecture & Geno AI Backend",
        "author": "Mahmoud Galal",
        "docs": "/docs",
        "health": f"{settings.api_prefix}/health",
    }
