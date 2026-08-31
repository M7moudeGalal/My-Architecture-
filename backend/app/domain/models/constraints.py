from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field, ConfigDict
from enum import Enum

class ConstraintLevel(str, Enum):
    HARD = "HARD"
    SOFT = "SOFT"
    RECOMMENDATION = "RECOMMENDATION"
    ASSUMPTION = "ASSUMPTION"
    CONFLICT = "CONFLICT"

class ArchitectureConstraint(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str
    level: ConstraintLevel = Field(default=ConstraintLevel.HARD)
    target_field: str = Field(description="The architectural field targeted, e.g. cloud, orchestration, database")
    value: str = Field(description="The mandatory or preferred value, e.g. aws, eks, postgresql")
    reason: Optional[str] = None
    source_requirement: Optional[str] = None
    is_immutable: bool = Field(default=True, description="HARD constraints cannot be modified without explicit confirmation")

class RequirementConflict(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str
    conflicting_requirements: List[str] = Field(default_factory=list)
    tension_summary: str
    tradeoffs: List[str] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)

class HardConstraintConflictResolution(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    conflict_detected: bool = Field(default=False)
    conflicting_hard_constraint: Optional[ArchitectureConstraint] = None
    new_request: Optional[str] = None
    explanation: Optional[str] = None
    response_message: Optional[str] = None
    replacement_target: Optional[str] = None
