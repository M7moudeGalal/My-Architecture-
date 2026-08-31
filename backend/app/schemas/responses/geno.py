from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict
from ...domain.models import (
    ArchitectureGraph,
    ArchitectureScore,
    ArchitectureAssessment,
    ArchitectureDecision,
    ArchitecturalDecisionRecord,
    ValidationResult,
    RiskFinding,
    ArchitectureAlternative,
    ProjectConfig,
    ArchitectureDiff,
)

class GenoMetadata(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    mode: str = "architect"
    model: str = "gpt-4o"
    provider: str = "openai"
    fallback_used: bool = False
    execution_time_ms: Optional[int] = 120

class GenoGenerateResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: str
    geno: GenoMetadata
    requirements: Dict[str, Any]
    architecture: ArchitectureGraph
    graph: ArchitectureGraph  # Alias for frontend compatibility
    score: ArchitectureScore
    assessment: Optional[ArchitectureAssessment] = None
    decisions: List[ArchitectureDecision]
    adrs: List[ArchitecturalDecisionRecord]
    validation: ValidationResult
    risks: List[RiskFinding]
    alternatives: List[ArchitectureAlternative]
    config: ProjectConfig
    assumptions: List[str]
    confidence: float = 0.95
    mermaid: str

class GenoChatResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    success: bool = True
    operation: Optional[str] = None
    target: Optional[str] = None
    error: Optional[str] = None
    answer: str
    architecture_changes: Optional[List[str]] = Field(default_factory=list)
    affected_components: Optional[List[str]] = Field(default_factory=list)
    updated_graph: Optional[ArchitectureGraph] = None
    updated_config: Optional[ProjectConfig] = None
    diff: Optional[ArchitectureDiff] = None
    reasoning: Optional[str] = None
    warnings: Optional[List[str]] = Field(default_factory=list)
    conflict_resolution: Optional[Dict[str, Any]] = None
