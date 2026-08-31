from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field, ConfigDict
from ...domain.models import ProjectConfig, ArchitectureGraph

class ArchitectureGenerateRequest(ProjectConfig):
    """Wizard request payload inherits directly from ProjectConfig with alias support."""
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

class RegenerateRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    current_config: ProjectConfig
    changed_keys: Optional[Dict[str, Any]] = None
    reason: Optional[str] = "User requested architecture regeneration"

class ValidateRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    config: ProjectConfig
    graph: Optional[ArchitectureGraph] = None

class DiffRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    graph_a: ArchitectureGraph
    graph_b: ArchitectureGraph
