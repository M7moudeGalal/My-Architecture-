from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from .component import ArchitectureNode
from .connection import ArchitectureEdge
from .scoring import ArchitectureScore, ScoreMetrics
from .decisions import ArchitectureDecision, ArchitecturalDecisionRecord
from .validation import ValidationResult, RiskFinding
from .assessment import CategoryAssessment, ArchitectureAssessment
from .diff import ArchitectureDiff
from .requirements import ProjectConfig
from ..enums import ArchitectureStyle

class ArchitectureGraph(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    nodes: List[ArchitectureNode] = Field(default_factory=list)
    edges: List[ArchitectureEdge] = Field(default_factory=list)

class ArchitectureAlternative(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    name: str
    style: ArchitectureStyle
    score: int = Field(default=85, ge=0, le=100)
    metrics: ScoreMetrics
    graph: ArchitectureGraph
    decisions: List[ArchitectureDecision] = Field(default_factory=list)
    assessment: Optional[ArchitectureAssessment] = None
    pros: List[str] = Field(default_factory=list)
    cons: List[str] = Field(default_factory=list)
    best_for: Optional[str] = None
    why_not_primary: Optional[str] = None

class CanonicalArchitecture(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: str
    name: Optional[str] = None
    style: Optional[ArchitectureStyle] = None
    layers: List[str] = Field(default_factory=list)
    graph: ArchitectureGraph
    score: ArchitectureScore
    assessment: Optional[ArchitectureAssessment] = None
    decisions: List[ArchitectureDecision] = Field(default_factory=list)
    adrs: List[ArchitecturalDecisionRecord] = Field(default_factory=list)
    validation: ValidationResult
    risks: List[RiskFinding] = Field(default_factory=list)
    alternatives: List[ArchitectureAlternative] = Field(default_factory=list)
    config: ProjectConfig
    assumptions: List[str] = Field(default_factory=list)
    confidence: float = Field(default=0.95, ge=0.0, le=1.0)
    metadata: Dict[str, Any] = Field(default_factory=dict)

class ArchitectureResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: str
    graph: ArchitectureGraph
    score: ArchitectureScore
    assessment: Optional[ArchitectureAssessment] = None
    decisions: List[ArchitectureDecision]
    validation: ValidationResult
    alternatives: List[ArchitectureAlternative]
    config: ProjectConfig

class RegenerateResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    graph: ArchitectureGraph
    score: ArchitectureScore
    assessment: Optional[ArchitectureAssessment] = None
    decisions: List[ArchitectureDecision]
    validation: ValidationResult
    diff: ArchitectureDiff

class Technology(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: str
    name: str
    category: str
    description: Optional[str] = None
    provider: Optional[str] = None
    complexity: int = Field(default=50, ge=1, le=100)
    scalability: int = Field(default=80, ge=1, le=100)
    cost: int = Field(default=50, ge=1, le=100)
    requires: List[str] = Field(default_factory=list)
    supports: List[str] = Field(default_factory=list)
    incompatible_with: List[str] = Field(default_factory=list)

class CloudProviderInfo(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: str
    name: str
    services: List[str] = Field(default_factory=list)

