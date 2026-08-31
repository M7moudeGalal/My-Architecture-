from fastapi import APIRouter
from typing import List, Dict, Any
from ...domain.models import Technology, CloudProviderInfo
from ...knowledge.loader import knowledge_loader

router = APIRouter(tags=["Knowledge"])

@router.get("/technologies", response_model=List[Technology], summary="List Supported Technologies")
async def get_technologies():
    return knowledge_loader.get_technologies()

@router.get("/clouds", response_model=List[CloudProviderInfo], summary="List Cloud Providers & Services")
async def get_clouds():
    return knowledge_loader.get_clouds()

@router.get("/architecture-patterns", summary="List Architecture Patterns")
async def get_architecture_patterns():
    return knowledge_loader.get_architecture_patterns()
