from typing import List, Optional
from pydantic import BaseModel, Field
from ..enums import Severity, ValidationStatus, ValidationCategory

class ValidationItem(BaseModel):
    status: ValidationStatus = Field(default=ValidationStatus.VALID)
    message: str
    nodes: Optional[List[str]] = Field(default_factory=list)
    code: Optional[str] = None
    severity: Optional[Severity] = Field(default=Severity.INFO)
    category: Optional[ValidationCategory] = Field(default=ValidationCategory.COMPATIBILITY)
    explanation: Optional[str] = None
    recommendations: Optional[List[str]] = Field(default_factory=list)

class ValidationResult(BaseModel):
    valid: List[ValidationItem] = Field(default_factory=list)
    warnings: List[ValidationItem] = Field(default_factory=list)
    conflicts: List[ValidationItem] = Field(default_factory=list)

class RiskFinding(BaseModel):
    id: str
    title: str
    severity: Severity = Field(default=Severity.WARNING)
    category: str
    description: str
    affected_components: List[str] = Field(default_factory=list)
    mitigation_strategy: str
