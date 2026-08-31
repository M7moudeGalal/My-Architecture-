from fastapi import APIRouter
from datetime import datetime, timezone

router = APIRouter(tags=["Health"])

@router.get("/health", summary="Health Check")
async def health_check():
    return {
        "status": "healthy",
        "service": "My Architecture & Geno AI Backend",
        "version": "2.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
