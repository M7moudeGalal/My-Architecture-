from typing import List, Optional
from pydantic import BaseModel, Field

class ArchitectureDiff(BaseModel):
    added: List[str] = Field(default_factory=list)
    removed: List[str] = Field(default_factory=list)
    changed: List[str] = Field(default_factory=list)
    reason: str = Field(default="Architecture update applied.")
    added_edges: List[str] = Field(default_factory=list)
    removed_edges: List[str] = Field(default_factory=list)
    changed_technologies: List[str] = Field(default_factory=list)
