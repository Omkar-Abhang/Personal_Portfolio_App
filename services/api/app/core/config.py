from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"
    # psycopg 3 driver: the same URL works for the async app engine and for sync Alembic.
    database_url: str = "postgresql+psycopg://portfolio:portfolio@localhost:5432/portfolio"
    # Injected at image build time by CI; shown in /api/health and the site's status chip.
    git_sha: str = "dev"

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
