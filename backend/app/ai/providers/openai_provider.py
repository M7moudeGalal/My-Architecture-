import json
import base64
import httpx
from typing import Optional, Type, TypeVar, Dict, Any
from pydantic import BaseModel, ValidationError
from ..provider import AIProvider
from ...config.settings import settings

T = TypeVar("T", bound=BaseModel)

class OpenAIProvider(AIProvider):
    def __init__(self, api_key: Optional[str] = None, base_url: Optional[str] = None):
        self.api_key = api_key or settings.ai_api_key
        self.base_url = (base_url or settings.ai_base_url or "https://api.openai.com/v1").rstrip("/")
        self.timeout = settings.ai_timeout_seconds

    async def generate_text(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        model: Optional[str] = None,
        temperature: float = 0.2,
        max_tokens: int = 2000,
    ) -> str:
        if not self.api_key:
            raise ValueError("AI API Key is not configured.")

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": model or settings.ai_standard_model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            res = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            res.raise_for_status()
            data = res.json()
            return data["choices"][0]["message"]["content"].strip()

    async def generate_structured(
        self,
        prompt: str,
        response_model: Type[T],
        system_prompt: Optional[str] = None,
        model: Optional[str] = None,
        temperature: float = 0.1,
    ) -> T:
        if not self.api_key:
            raise ValueError("AI API Key is not configured.")

        # Request JSON mode or structured schema
        schema_json = json.dumps(response_model.model_json_schema())
        enhanced_system = (system_prompt or "") + f"\nOutput ONLY valid JSON strictly adhering to this JSON Schema:\n{schema_json}"

        raw_text = await self.generate_text(
            prompt=prompt,
            system_prompt=enhanced_system,
            model=model,
            temperature=temperature,
        )

        # Clean code fences if present
        clean_json = raw_text.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.startswith("```"):
            clean_json = clean_json[3:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
        clean_json = clean_json.strip()

        parsed_data = json.loads(clean_json)
        return response_model.model_validate(parsed_data)

    async def analyze_image(
        self,
        image_bytes: bytes,
        prompt: str,
        system_prompt: Optional[str] = None,
        model: Optional[str] = None,
    ) -> str:
        if not self.api_key:
            raise ValueError("AI API Key is not configured.")

        b64_image = base64.b64encode(image_bytes).decode("utf-8")
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})

        messages.append(
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:image/png;base64,{b64_image}"},
                    },
                ],
            }
        )

        payload = {
            "model": model or settings.ai_vision_model,
            "messages": messages,
            "max_tokens": 2000,
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            res = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            res.raise_for_status()
            data = res.json()
            return data["choices"][0]["message"]["content"].strip()
