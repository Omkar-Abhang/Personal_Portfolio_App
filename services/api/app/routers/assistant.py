from dataclasses import dataclass
from functools import lru_cache
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.db import get_session
from app.models.job_lead import JobLead
from app.schemas.assistant import AssistantStatus, ChatRequest, JobLeadCreated, JobLeadIn
from app.services.assistant import (
    HONEYPOT_REPLY,
    Assistant,
    canned_reply_events,
    get_assistant,
    logger,
)
from app.services.rate_limit import SlidingWindowLimiter, client_ip, retry_after_header

router = APIRouter(prefix="/assistant", tags=["assistant"])

SSE_HEADERS = {"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
RATE_LIMITED_DETAIL = "Too many requests. Please try again later."
# Machine-readable so the widget can tell "the whole site is capped" from "you sent too many".
DAILY_LIMIT_DETAIL = "daily_limit"
DAILY_CAP_KEY = "global"


@dataclass(frozen=True)
class RateLimiters:
    chat: SlidingWindowLimiter
    jobs: SlidingWindowLimiter
    daily: SlidingWindowLimiter
    jobs_daily: SlidingWindowLimiter


@lru_cache
def get_rate_limiters() -> RateLimiters:
    """FastAPI dependency: one set of limiters per process, sized from settings."""
    s = get_settings()
    return RateLimiters(
        chat=SlidingWindowLimiter(s.assistant_chat_limit, s.assistant_chat_window_seconds),
        jobs=SlidingWindowLimiter(s.assistant_jobs_limit, s.assistant_jobs_window_seconds),
        daily=SlidingWindowLimiter(s.assistant_daily_limit, 24 * 60 * 60),
        jobs_daily=SlidingWindowLimiter(s.assistant_jobs_daily_limit, 24 * 60 * 60),
    )


AssistantDep = Annotated[Assistant | None, Depends(get_assistant)]
LimitersDep = Annotated[RateLimiters, Depends(get_rate_limiters)]


def _enforce(limiter: SlidingWindowLimiter, key: str, detail: str = RATE_LIMITED_DETAIL) -> None:
    wait = limiter.hit(key)
    if wait is not None:
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            detail=detail,
            headers=retry_after_header(wait),
        )


@router.get("/status", response_model=AssistantStatus)
async def assistant_status(assistant: AssistantDep) -> AssistantStatus:
    return AssistantStatus(enabled=assistant is not None)


@router.post("/chat")
async def chat(
    body: ChatRequest, request: Request, assistant: AssistantDep, limiters: LimitersDep
) -> StreamingResponse:
    """Streams a reply as server-sent events: `delta`* (after a `reset`, discard the text so
    far), then `done` or `error`."""
    if assistant is None:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE, detail="The assistant is currently unavailable."
        )
    _enforce(limiters.chat, client_ip(request))
    if body.website:
        events = canned_reply_events(HONEYPOT_REPLY)
    else:
        # Only real Claude calls count toward the global daily spend cap.
        _enforce(limiters.daily, DAILY_CAP_KEY, DAILY_LIMIT_DETAIL)
        events = assistant.reply_events(body.messages)
    return StreamingResponse(events, media_type="text/event-stream", headers=SSE_HEADERS)


@router.post("/jobs", status_code=status.HTTP_201_CREATED, response_model=JobLeadCreated)
async def share_job(
    body: JobLeadIn,
    request: Request,
    limiters: LimitersDep,
    session: Annotated[AsyncSession, Depends(get_session)],
) -> JobLeadCreated:
    _enforce(limiters.jobs, client_ip(request))
    if body.website:
        # Honeypot filled: look successful so bots learn nothing, but store nothing.
        return JobLeadCreated()
    # Bounds how many leads a distributed flood can store in a day; honeypot hits don't count.
    _enforce(limiters.jobs_daily, DAILY_CAP_KEY, DAILY_LIMIT_DETAIL)
    lead = JobLead(
        role=body.role,
        company=body.company,
        jd_url=body.jd_url,
        contact_name=body.contact_name,
        contact_email=str(body.contact_email),
        message=body.message,
    )
    session.add(lead)
    try:
        await session.commit()
    except SQLAlchemyError:
        await session.rollback()
        logger.exception("assistant: could not store job lead")
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Could not save right now. Please try again later.",
        ) from None
    # Contact details stay out of logs.
    logger.info("assistant: job lead id=%s role=%r company=%r", lead.id, lead.role, lead.company)
    return JobLeadCreated()
