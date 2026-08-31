from pydantic import BaseModel
from ...domain.models import ArchitectureDiff

class DiffResponse(BaseModel):
    diff: ArchitectureDiff
