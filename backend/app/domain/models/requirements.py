from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from ..enums import (
    ProjectType,
    ArchitectureStyle,
    ScaleLevel,
    TrafficLevel,
    DatabaseType,
    DatabaseStrategy,
    CloudProvider,
    Containerization,
    Orchestration,
    CommunicationType,
    CacheType,
    MessagingType,
    AuthType,
    StorageType,
    PriorityKey,
    RequirementState,
)

class RequirementItem(BaseModel):
    key: str
    value: Any
    state: RequirementState = Field(default=RequirementState.EXPLICIT)
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    source_snippet: Optional[str] = None
    reasoning: Optional[str] = None

class ProjectConfig(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    project_type: ProjectType = Field(default=ProjectType.ECOMMERCE, alias="projectType")
    custom_description: Optional[str] = Field(default=None, alias="customDescription")
    scale: ScaleLevel = Field(default=ScaleLevel.FROM_10K_100K)
    traffic: TrafficLevel = Field(default=TrafficLevel.MODERATE)
    architecture: ArchitectureStyle = Field(default=ArchitectureStyle.AUTO)
    database: DatabaseType = Field(default=DatabaseType.AUTO)
    database_strategy: DatabaseStrategy = Field(default=DatabaseStrategy.AUTO, alias="databaseStrategy")
    cloud: CloudProvider = Field(default=CloudProvider.AWS)
    containerization: Containerization = Field(default=Containerization.DOCKER)
    orchestration: Orchestration = Field(default=Orchestration.EKS)
    communication: CommunicationType = Field(default=CommunicationType.REST)
    cache: CacheType = Field(default=CacheType.AUTO)
    messaging: MessagingType = Field(default=MessagingType.AUTO)
    auth: AuthType = Field(default=AuthType.JWT)
    storage: StorageType = Field(default=StorageType.AUTO)
    priorities: List[PriorityKey] = Field(
        default_factory=lambda: [PriorityKey.SCALABILITY, PriorityKey.PERFORMANCE, PriorityKey.SECURITY]
    )

class NormalizedRequirements(BaseModel):
    config: ProjectConfig
    items: Dict[str, RequirementItem] = Field(default_factory=dict)
    explicit_requirements: List[str] = Field(default_factory=list)
    inferred_requirements: List[str] = Field(default_factory=list)
    assumptions: List[str] = Field(default_factory=list)
    unknowns: List[str] = Field(default_factory=list)
    questions: List[str] = Field(default_factory=list)
    business_domains: List[str] = Field(default_factory=list)
    critical_workflows: List[str] = Field(default_factory=list)
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
