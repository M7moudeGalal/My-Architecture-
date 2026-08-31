from ..domain.enums import TaskComplexity
from ..config.settings import settings

class AIModelRouter:
    def route(self, complexity: TaskComplexity) -> str:
        if complexity == TaskComplexity.FAST:
            return settings.ai_fast_model
        elif complexity == TaskComplexity.STANDARD:
            return settings.ai_standard_model
        elif complexity == TaskComplexity.REASONING:
            return settings.ai_reasoning_model
        elif complexity == TaskComplexity.VISION:
            return settings.ai_vision_model
        return settings.ai_standard_model

model_router = AIModelRouter()
