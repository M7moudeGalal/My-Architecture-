import logging
from typing import Optional, Type, TypeVar, Any, Dict
from pydantic import BaseModel
from .provider import AIProvider
from .providers.openai_provider import OpenAIProvider
from .router import model_router
from ..domain.enums import TaskComplexity
from ..config.settings import settings

logger = logging.getLogger(__name__)
T = TypeVar("T", bound=BaseModel)

class AIManager:
    def __init__(self, provider: Optional[AIProvider] = None):
        self.provider = provider or OpenAIProvider()
        self.router = model_router

    async def generate_text(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        complexity: TaskComplexity = TaskComplexity.STANDARD,
        temperature: float = 0.2,
    ) -> Dict[str, Any]:
        model = self.router.route(complexity)
        try:
            content = await self.provider.generate_text(
                prompt=prompt,
                system_prompt=system_prompt,
                model=model,
                temperature=temperature,
            )
            return {
                "content": content,
                "model": model,
                "provider": settings.ai_provider,
                "fallback_used": False,
            }
        except Exception as e:
            logger.warning(f"AI Provider failed on model {model}: {e}. Attempting fallback.")
            if complexity == TaskComplexity.REASONING:
                # Fallback to STANDARD model
                fallback_model = self.router.route(TaskComplexity.STANDARD)
                try:
                    content = await self.provider.generate_text(
                        prompt=prompt,
                        system_prompt=system_prompt,
                        model=fallback_model,
                        temperature=temperature,
                    )
                    return {
                        "content": content,
                        "model": fallback_model,
                        "provider": settings.ai_provider,
                        "fallback_used": True,
                    }
                except Exception as ex:
                    logger.error(f"Fallback model failed: {ex}")

            # Return rich deterministic reasoning
            return {
                "content": "",
                "model": "deterministic_engine",
                "provider": "deterministic",
                "fallback_used": True,
            }

    async def generate_structured(
        self,
        prompt: str,
        response_model: Type[T],
        system_prompt: Optional[str] = None,
        complexity: TaskComplexity = TaskComplexity.STANDARD,
    ) -> Optional[T]:
        model = self.router.route(complexity)
        try:
            return await self.provider.generate_structured(
                prompt=prompt,
                response_model=response_model,
                system_prompt=system_prompt,
                model=model,
            )
        except Exception as e:
            logger.warning(f"Structured AI generation error on {model}: {e}. Retrying once with fast model.")
            try:
                fast_model = self.router.route(TaskComplexity.FAST)
                return await self.provider.generate_structured(
                    prompt=prompt,
                    response_model=response_model,
                    system_prompt=system_prompt,
                    model=fast_model,
                )
            except Exception as ex:
                logger.error(f"Structured fallback failed: {ex}")
                return None

ai_manager = AIManager()
