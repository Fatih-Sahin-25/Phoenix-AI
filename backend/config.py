import secrets

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Phoenix AI"
    environment: str = "development"

    demo_mode: bool = False

    database_url: str = "sqlite:///./data/phoenix.db"

    # =========================================================
    # AUTHENTICATION
    # =========================================================

    jwt_secret_key: str = ""

    jwt_expire_minutes: int = 1440

    # One-time Super Admin bootstrap secret.
    #
    # IMPORTANT:
    # Set this through the Render environment variables.
    # Never commit the real secret to GitHub.
    phoenix_bootstrap_secret: str = ""

    # =========================================================
    # SHOPIFY
    # =========================================================

    shopify_store_domain: str = ""
    shopify_access_token: str = ""
    shopify_api_version: str = "2026-07"

    # =========================================================
    # AI
    # =========================================================

    ai_api_key: str = ""

    # =========================================================
    # SYNC
    # =========================================================

    shop_sync_interval: int = 30
    market_sync_interval: int = 120

    # =========================================================
    # AUTONOMY
    # =========================================================

    max_daily_autonomous_spend: float = 0

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
        hide_input_in_errors=True,
    )

    @model_validator(mode="after")
    def validate_auth(self):
        self.environment = self.environment.strip().lower()
        if not self.jwt_secret_key and self.environment in {"development", "test"}:
            self.jwt_secret_key = secrets.token_urlsafe(48)
        if len(self.jwt_secret_key.strip()) < 32:
            raise ValueError("Configure JWT_SECRET_KEY with at least 32 random characters.")
        return self

    @property
    def demo_enabled(self) -> bool:
        return self.environment == "development" and self.demo_mode


settings = Settings()
