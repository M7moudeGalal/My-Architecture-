from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any

class FreeNodeSchema(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: str
    name: str
    category: Optional[str] = "service"
    technology: Optional[str] = None
    cloudProvider: Optional[str] = None
    deployment: Optional[str] = None
    environment: Optional[str] = "production"
    position: Optional[Dict[str, float]] = None
    data: Optional[Dict[str, Any]] = None

class FreeEdgeSchema(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: str
    source: str
    target: str
    protocol: Optional[str] = "REST"
    label: Optional[str] = None
    data: Optional[Dict[str, Any]] = None

class FreeWorkspaceAnalyzeRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    nodes: List[FreeNodeSchema] = Field(default_factory=list)
    edges: List[FreeEdgeSchema] = Field(default_factory=list)
    name: Optional[str] = "Free Diagram"

class FreeWorkspaceConvertRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    nodes: List[FreeNodeSchema] = Field(default_factory=list)
    edges: List[FreeEdgeSchema] = Field(default_factory=list)
    name: Optional[str] = "Converted Architecture"

class FreeWorkspaceGenerateRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    prompt: str

class ValidateConnectionRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    source: FreeNodeSchema
    target: FreeNodeSchema
    protocol: Optional[str] = None
    direction: Optional[str] = "outbound"
    is_user_override: Optional[bool] = False

class ValidateGraphRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    nodes: List[FreeNodeSchema] = Field(default_factory=list)
    edges: List[FreeEdgeSchema] = Field(default_factory=list)
    project_config: Optional[Dict[str, Any]] = None

class SimulateFailureRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    target_component: str
    nodes: List[FreeNodeSchema] = Field(default_factory=list)
    edges: List[FreeEdgeSchema] = Field(default_factory=list)

class SimulateScaleRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    scale_factor: Optional[str] = "10x"
    nodes: List[FreeNodeSchema] = Field(default_factory=list)
    edges: List[FreeEdgeSchema] = Field(default_factory=list)

