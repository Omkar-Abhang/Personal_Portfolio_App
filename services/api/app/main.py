from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI

from app.core.config import get_settings
from app.db import engine
from app.routers import assistant, health
from app.services.assistant import get_assistant


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Load the assistant's knowledge and client at startup rather than on the first chat.
    get_assistant()
    yield
    await engine.dispose()


settings = get_settings()

app = FastAPI(
    title="Portfolio API",
    version=settings.git_sha,
    lifespan=lifespan,
    # Everything lives under /api so Caddy can route by path on both the site and admin hosts.
    docs_url="/api/docs",
    redoc_url=None,
    openapi_url="/api/openapi.json",
)

api = APIRouter(prefix="/api")
api.include_router(health.router)
api.include_router(assistant.router)
# Phase 1+: public (snapshot, contact), auth, admin, stream routers.
app.include_router(api)
