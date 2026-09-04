from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Phoenix AI"
    environment: str = "development"

    demo_mode: bool = True

    database_url: str = "sqlite:///./data/phoenix.db"

    # =========================================================
    # AUTHENTICATION
    # =========================================================

    jwt_secret_key: str = (
        "CHANGE-THIS-IN-PRODUCTION"
    )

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
    )


settings = Settings()
