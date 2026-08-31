from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from ..enums import NodeCategory, ArchitectureLayer, ValidationStatus
from .evidence import WhyThisComponent

class ArchitectureNode(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str
    name: str
    technology: str
    category: NodeCategory
    layer: int = Field(default=0, description="Layer index for hierarchical layout")
    status: ValidationStatus = Field(default=ValidationStatus.VALID)
    deployment: Optional[str] = None
    platform: Optional[str] = None
    communication: Optional[str] = None
    responsibilities: List[str] = Field(default_factory=list)
    dependencies: List[str] = Field(default_factory=list)
    reasoning: Optional[str] = None
    why_this_component: Optional[WhyThisComponent] = None
    evidence_ids: List[str] = Field(default_factory=list)
    risks: List[str] = Field(default_factory=list)
    failure_impact: Optional[str] = None
    scaling_behavior: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)

# Alias for canonical domain usage
ArchitectureComponent = ArchitectureNode
