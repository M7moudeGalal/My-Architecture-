from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from ...domain.models import (
    ArchitectureGraph,
    ArchitectureScore,
    ArchitectureAssessment,
    ArchitectureDecision,
    ValidationResult,
    ArchitectureAlternative,
    ProjectConfig,
    ArchitectureDiff,
)

class ArchitectureResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str
    graph: ArchitectureGraph
    score: ArchitectureScore
    assessment: Optional[ArchitectureAssessment] = None
    decisions: List[ArchitectureDecision]
    validation: ValidationResult
    alternatives: List[ArchitectureAlternative]
    config: ProjectConfig
    mermaid: Optional[str] = None

class RegenerateResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    graph: ArchitectureGraph
    score: ArchitectureScore
    assessment: Optional[ArchitectureAssessment] = None
    decisions: List[ArchitectureDecision]
    validation: ValidationResult
    diff: ArchitectureDiff
    mermaid: Optional[str] = None
