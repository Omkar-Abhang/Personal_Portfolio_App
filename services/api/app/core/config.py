from functools import lru_cache

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL


class Settings(BaseSettings):
    # Loads the repo-root .env, then services/api/.env (later file wins). Paths are relative
    # to the working directory (services/api when running uvicorn/alembic locally).
    # Missing files are skipped; real environment variables always win.
    model_config = SettingsConfigDict(env_file=("../../.env", ".env"), extra="ignore")

    environment: str = "development"

    postgres_user: str = "portfolio"
    postgres_password: str = "portfolio"  # noqa: S105 - local dev default only
    postgres_db: str = "portfolio"
    postgres_host: str = "localhost"
    postgres_port: int = 5432
    # Full URL override (docker compose sets this). When unset, it's built from POSTGRES_*.
    database_url_override: str | None = Field(default=None, validation_alias="DATABASE_URL")

    # Injected at image build time by CI; shown in /api/health and the site's status chip.
    git_sha: str = "dev"

    # Recruiter assistant. Without a key the assistant reports itself disabled instead of failing.
    anthropic_api_key: SecretStr | None = None
    assistant_model: str = "claude-opus-5-5"
    # Abuse limits per client IP, plus global daily caps on Claude calls (to bound spend) and on
    # stored leads. All are in-memory and per uvicorn process: with N workers each limit is
    # effectively N times higher (docker-compose.yml runs one worker for this reason).
    assistant_chat_limit: int = 20
    assistant_chat_window_seconds: int = 600
    assistant_jobs_limit: int = 5
    assistant_jobs_window_seconds: int = 3600
    assistant_daily_limit: int = 300
    assistant_jobs_daily_limit: int = 50

    @property
    def assistant_enabled(self) -> bool:
        # docker compose passes ANTHROPIC_API_KEY="" when unset, so blank counts as missing.
        key = self.anthropic_api_key
        return key is not None and key.get_secret_value().strip() != ""

    @property
    def database_url(self) -> str:
        # psycopg 3 driver: the same URL works for the async app engine and for sync Alembic.
        if self.database_url_override:
            return self.database_url_override
        return URL.create(
            "postgresql+psycopg",
            username=self.postgres_user,
            password=self.postgres_password,
            host=self.postgres_host,
            port=self.postgres_port,
            database=self.postgres_db,
        ).render_as_string(hide_password=False)

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
