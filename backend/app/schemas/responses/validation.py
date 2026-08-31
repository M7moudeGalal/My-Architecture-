from pydantic import BaseModel
from ...domain.models import ValidationResult

class ValidationResponse(BaseModel):
    validation: ValidationResult
