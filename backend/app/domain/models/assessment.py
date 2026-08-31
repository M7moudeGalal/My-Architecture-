from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict

class CategoryAssessment(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    category: str
    label: str
    level: str  # "Optimal", "Strong", "Good", "Moderate", "Weak", "High Risk", "Insufficient Information"
    positive_evidence: List[str] = Field(default_factory=list)
    concerns: List[str] = Field(default_factory=list)
    reason: str
    related_components: List[str] = Field(default_factory=list)
    confidence: str = Field(default="HIGH")
    evidence_ids: List[str] = Field(default_factory=list)

class ArchitectureAssessment(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    overall_summary: str
    overall_status: str  # "Production Ready", "Requires Review", "High Risk", "Needs Architectural Definition"
    categories: Dict[str, CategoryAssessment] = Field(default_factory=dict)
    strengths_summary: List[str] = Field(default_factory=list)
    critical_concerns: List[str] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)
    confidence: str = Field(default="HIGH")
