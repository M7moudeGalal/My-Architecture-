from typing import Optional
from pydantic import BaseModel, Field

class DocumentAnalysisRequest(BaseModel):
    text_content: Optional[str] = None
    diagram_type: Optional[str] = "architecture"
