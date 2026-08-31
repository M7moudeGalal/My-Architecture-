import pytest
from app.domain.enums import TaskComplexity
from app.ai.router import model_router
from app.ai.manager import ai_manager
from app.config.settings import settings

def test_model_router_mappings():
    assert model_router.route(TaskComplexity.FAST) == settings.ai_fast_model
    assert model_router.route(TaskComplexity.STANDARD) == settings.ai_standard_model
    assert model_router.route(TaskComplexity.REASONING) == settings.ai_reasoning_model
    assert model_router.route(TaskComplexity.VISION) == settings.ai_vision_model

@pytest.mark.asyncio
async def test_ai_manager_deterministic_fallback():
    # Test graceful fallback when no API key is provided
    res = await ai_manager.generate_text("Design an e-commerce platform", complexity=TaskComplexity.STANDARD)
    assert "content" in res
    assert res["fallback_used"] is True
    assert res["provider"] == "deterministic"
