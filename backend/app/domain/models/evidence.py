from typing import List, Optional, Any
from pydantic import BaseModel, Field, ConfigDict
from enum import Enum

class ProvenanceType(str, Enum):
    EXPLICIT = "EXPLICIT"
    INFERRED = "INFERRED"
    ASSUMED = "ASSUMED"
    RECOMMENDED = "RECOMMENDED"
    DETECTED = "DETECTED"
    UNKNOWN = "UNKNOWN"

class EvidenceImpact(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"

class EvidenceConfidence(str, Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"

class EvidenceItem(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str
    source_type: str = Field(description="requirement | component | connection | technology | pattern | rule | validation | risk | assumption")
    source_id: str
    claim: str
    impact: EvidenceImpact = Field(default=EvidenceImpact.POSITIVE)
    confidence: EvidenceConfidence = Field(default=EvidenceConfidence.HIGH)
    provenance: ProvenanceType = Field(default=ProvenanceType.EXPLICIT)
    reasoning: Optional[str] = None

class AssumptionItem(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: str
    assumption: str
    reason: str
    confidence: EvidenceConfidence = Field(default=EvidenceConfidence.MEDIUM)
    provenance: ProvenanceType = Field(default=ProvenanceType.ASSUMED)
    affects_architecture: bool = Field(default=True)

class WhyThisComponent(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    reason: str
    evidence: List[str] = Field(default_factory=list)
    tradeoffs: List[str] = Field(default_factory=list)
    provenance: ProvenanceType = Field(default=ProvenanceType.INFERRED)
    confidence: EvidenceConfidence = Field(default=EvidenceConfidence.HIGH)
