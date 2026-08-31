from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from ...domain.enums import OptimizationTarget, CloudProvider
from ...domain.models import ProjectConfig, ArchitectureGraph

class GenoGenerateRequest(BaseModel):
    prompt: str = Field(..., min_length=3, description="Natural language system architecture prompt")
    stream: bool = Field(default=False)

class GenoAnalyzeRequest(BaseModel):
    prompt: str = Field(..., min_length=3)

class GenoChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    current_config: Optional[ProjectConfig] = None
    current_graph: Optional[ArchitectureGraph] = None
    history: Optional[List[Dict[str, str]]] = Field(default_factory=list)

class GenoReviewRequest(BaseModel):
    graph: ArchitectureGraph
    config: Optional[ProjectConfig] = None

class GenoOptimizeRequest(BaseModel):
    current_config: ProjectConfig
    target: OptimizationTarget = Field(default=OptimizationTarget.COST)

class GenoMigrateRequest(BaseModel):
    current_config: ProjectConfig
    target_cloud: CloudProvider = Field(default=CloudProvider.AWS)
