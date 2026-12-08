from fastapi import APIRouter, Response, status

from app import db
from app.core.config import get_settings
from app.schemas.health import Health

router = APIRouter(prefix="/health", tags=["health"])


@router.get("", response_model=Health)
async def liveness() -> Health:
    """Process is up. Used by the container healthcheck; never touches the database."""
    return Health(status="ok", db="skipped", version=get_settings().git_sha)


@router.get("/ready", response_model=Health)
async def readiness(response: Response) -> Health:
    """Process can serve real traffic (database reachable)."""
    if await db.check_database():
        return Health(status="ok", db="ok", version=get_settings().git_sha)
    response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return Health(status="degraded", db="down", version=get_settings().git_sha)
