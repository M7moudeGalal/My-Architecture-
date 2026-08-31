from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict

class ArchitectureDecision(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    decision: str
    reason: str
    evidence_chain: List[str] = Field(default_factory=list)
    constraint_level: Optional[str] = None
    provenance: Optional[str] = None
    confidence: float = Field(default=0.9, ge=0.0, le=1.0)

class ArchitecturalDecisionRecord(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str
    title: str
    context: str
    decision: str
    alternatives_considered: List[str] = Field(default_factory=list)
    rationale: str
    tradeoffs: List[str] = Field(default_factory=list)
    consequences_positive: List[str] = Field(default_factory=list)
    consequences_negative: List[str] = Field(default_factory=list)
    evidence_chain: List[str] = Field(default_factory=list)
    constraint_level: Optional[str] = None
    provenance: Optional[str] = None
    confidence: float = Field(default=0.9, ge=0.0, le=1.0)
