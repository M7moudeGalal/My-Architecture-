from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from .component import ArchitectureNode
from .connection import ArchitectureEdge
from .requirements import ProjectConfig, RequirementItem
from .decisions import ArchitectureDecision, ArchitecturalDecisionRecord
from .validation import ValidationResult, RiskFinding
from .assessment import ArchitectureAssessment
from .constraints import ArchitectureConstraint, RequirementConflict
from .evidence import EvidenceItem, AssumptionItem
from .architecture import ArchitectureAlternative

class ArchitectureState(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str = Field(description="Unique session/architecture state ID")
    project: Optional[str] = None
    requirements: List[RequirementItem] = Field(default_factory=list)
    domains: List[str] = Field(default_factory=list)
    components: List[ArchitectureNode] = Field(default_factory=list)
    connections: List[ArchitectureEdge] = Field(default_factory=list)
    technologies: List[str] = Field(default_factory=list)
    patterns: List[str] = Field(default_factory=list)
    cloud: Optional[str] = None
    constraints: List[ArchitectureConstraint] = Field(default_factory=list)
    conflicts: List[RequirementConflict] = Field(default_factory=list)
    decisions: List[ArchitectureDecision] = Field(default_factory=list)
    adrs: List[ArchitecturalDecisionRecord] = Field(default_factory=list)
    evidence: List[EvidenceItem] = Field(default_factory=list)
    validation: Optional[ValidationResult] = None
    risks: List[RiskFinding] = Field(default_factory=list)
    assumptions: List[AssumptionItem] = Field(default_factory=list)
    assessments: Optional[ArchitectureAssessment] = None
    alternatives: List[ArchitectureAlternative] = Field(default_factory=list)
    history: List[Dict[str, Any]] = Field(default_factory=list)
    config: Optional[ProjectConfig] = None
