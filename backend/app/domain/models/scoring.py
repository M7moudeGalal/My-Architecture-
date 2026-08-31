from pydantic import BaseModel, Field

class ScoreMetrics(BaseModel):
    scalability: int = Field(default=80, ge=0, le=100)
    performance: int = Field(default=80, ge=0, le=100)
    security: int = Field(default=80, ge=0, le=100)
    maintainability: int = Field(default=80, ge=0, le=100)
    cost: int = Field(default=80, ge=0, le=100)
    complexity: int = Field(default=80, ge=0, le=100)

class ArchitectureScore(BaseModel):
    overall: int = Field(default=80, ge=0, le=100)
    metrics: ScoreMetrics = Field(default_factory=ScoreMetrics)
    breakdown_notes: dict[str, str] = Field(default_factory=dict)
