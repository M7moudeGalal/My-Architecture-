from typing import List, Union
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "My Architecture & Geno AI Backend"
    app_env: str = "development"
    debug: bool = True
    api_prefix: str = "/api/v1"

    frontend_url: str = Field(default="", description="Frontend URL for production CORS")

    # CORS settings
    cors_origins: Union[List[str], str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://localhost:3000",
            "http://127.0.0.1:5173",
            "https://my-architecture.vercel.app",
            "*",
        ]
    )

    @property
    def cors_origins_list(self) -> List[str]:
        origins: List[str] = []
        if isinstance(self.cors_origins, str):
            origins = [o.strip() for o in self.cors_origins.split(",") if o.strip()]
        elif isinstance(self.cors_origins, list):
            origins = list(self.cors_origins)
        
        if self.frontend_url and self.frontend_url.strip() and self.frontend_url.strip() not in origins:
            origins.append(self.frontend_url.strip())
        
        return origins or ["*"]

    # AI Provider configuration
    ai_provider: str = Field(default="openai", description="openai | compatible | mock")
    ai_api_key: str = Field(default="", description="API key for AI provider")
    ai_base_url: str = Field(default="", description="Base URL for custom/compatible AI provider")

    # Task-based AI Model IDs
    ai_fast_model: str = Field(default="gpt-4o-mini", description="Fast model for simple extraction")
    ai_standard_model: str = Field(default="gpt-4o", description="Standard model for generation & review")
    ai_reasoning_model: str = Field(default="o1-preview", description="Reasoning model for complex tradeoffs")
    ai_vision_model: str = Field(default="gpt-4o", description="Vision model for document and diagram analysis")

    # Fallback provider configuration
    ai_fallback_provider: str = Field(default="deterministic", description="Fallback provider")
    ai_fallback_model: str = Field(default="gpt-4o-mini", description="Fallback model")

    # Limits & Timeouts
    ai_timeout_seconds: int = Field(default=60, ge=5, le=300)
    max_upload_mb: int = Field(default=20, ge=1, le=100)

settings = Settings()
