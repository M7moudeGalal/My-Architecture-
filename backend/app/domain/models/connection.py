from typing import Optional, Dict, Any
from pydantic import BaseModel, Field
from ..enums import EdgeType, ConnectionProtocol

class ArchitectureEdge(BaseModel):
    id: str
    source: str
    target: str
    type: EdgeType = Field(default=EdgeType.SYNC)
    label: Optional[str] = None
    protocol: Optional[ConnectionProtocol] = None
    direction: str = Field(default="forward")
    description: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)

# Alias for canonical domain usage
ArchitectureConnection = ArchitectureEdge
