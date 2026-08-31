from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from ...domain.models import CanonicalArchitecture, ProjectConfig

class FindingItem(BaseModel):
    type: str  # 'spof' | 'bottleneck' | 'security' | 'recommendation'
    title: str
    description: str
    component_id: Optional[str] = None

class ScoreEstimation(BaseModel):
    scalability: int = 80
    performance: int = 80
    security: int = 80
    cost: int = 80

class FreeWorkspaceAnalyzeResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    architecture_style: str
    identified_components: int
    identified_technologies: List[str]
    findings: List[FindingItem]
    score_estimation: ScoreEstimation

class FreeWorkspaceConvertResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    canonical: CanonicalArchitecture
    config: ProjectConfig
