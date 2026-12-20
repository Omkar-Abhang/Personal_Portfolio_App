import logging

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.db import get_session
from app.main import app
from app.models.job_lead import JobLead
from app.routers.assistant import RateLimiters, get_rate_limiters
from app.services.rate_limit import SlidingWindowLimiter

client = TestClient(app)

LEAD = {
    "role": "  Backend Engineer ",
    "company": " Acme ",
    "jd_url": "https://acme.example/jobs/42",
    "contact_name": "Jordan",
    "contact_email": "jordan@acme.example",
    "message": "Remote-friendly team.",
}


class FakeSession:
    """Records what the endpoint adds and commits; no database involved."""

    def __init__(self, fail_commit: bool = False) -> None:
        self.added: list[object] = []
        self.commits = 0
        self.rollbacks = 0
        self._fail_commit = fail_commit

    def add(self, obj: object) -> None:
        self.added.append(obj)

    async def commit(self) -> None:
        if self._fail_commit:
            raise OperationalError("INSERT", {}, Exception("db down"))
        self.commits += 1

    async def rollback(self) -> None:
        self.rollbacks += 1


@pytest.fixture
def session() -> FakeSession:
    fake = FakeSession()
    app.dependency_overrides[get_session] = lambda: fake
    return fake


def use_limiters(jobs: int = 100, jobs_daily: int = 100) -> None:
    limiters = RateLimiters(
        chat=SlidingWindowLimiter(100, 600),
        jobs=SlidingWindowLimiter(jobs, 3600),
        daily=SlidingWindowLimiter(100, 86400),
        jobs_daily=SlidingWindowLimiter(jobs_daily, 86400),
    )
    app.dependency_overrides[get_rate_limiters] = lambda: limiters


@pytest.fixture(autouse=True)
def _fresh_limiters():
    use_limiters()


def test_job_lead_is_stored(session, caplog):
    with caplog.at_level(logging.INFO, logger="uvicorn.error"):
        res = client.post("/api/assistant/jobs", json=LEAD)
    assert res.status_code == 201
    assert res.json() == {"ok": True}
    assert session.commits == 1
    (lead,) = session.added
    assert isinstance(lead, JobLead)
    assert lead.role == "Backend Engineer"
    assert lead.company == "Acme"
    assert lead.jd_url == "https://acme.example/jobs/42"
    assert lead.contact_name == "Jordan"
    assert lead.contact_email == "jordan@acme.example"
    assert lead.message == "Remote-friendly team."
    assert "job lead" in caplog.text
    assert "jordan@acme.example" not in caplog.text


def test_job_lead_optional_fields_blank_become_null(session):
    res = client.post("/api/assistant/jobs", json={**LEAD, "jd_url": "", "message": "  "})
    assert res.status_code == 201
    (lead,) = session.added
    assert lead.jd_url is None
    assert lead.message is None


def test_job_lead_honeypot_not_stored(session):
    res = client.post("/api/assistant/jobs", json={**LEAD, "website": "spam.example"})
    assert res.status_code == 201
    assert res.json() == {"ok": True}
    assert session.added == []
    assert session.commits == 0


@pytest.mark.parametrize(
    "override",
    [
        {"contact_email": "not-an-email"},
        {"contact_email": "a@b"},
        {"contact_email": ("x" * 250) + "@example.com"},
        {"jd_url": "ftp://acme.example/job"},
        {"jd_url": "javascript:alert(1)"},
        {"jd_url": "acme.example/jobs"},
        {"jd_url": "https://acme.example/" + "x" * 500},
        {"role": "x"},
        {"company": "   "},
        {"contact_name": ""},
        {"message": "x" * 2001},
        {"website": "x" * 201},
    ],
)
def test_job_lead_validation_422(session, override):
    res = client.post("/api/assistant/jobs", json={**LEAD, **override})
    assert res.status_code == 422
    assert session.added == []


def test_job_lead_rate_limited(session):
    use_limiters(jobs=1)
    assert client.post("/api/assistant/jobs", json=LEAD).status_code == 201
    res = client.post("/api/assistant/jobs", json=LEAD)
    assert res.status_code == 429
    assert int(res.headers["Retry-After"]) >= 1
    assert res.json() == {"detail": "Too many requests. Please try again later."}


def test_job_lead_global_daily_cap(session):
    use_limiters(jobs_daily=1)
    first = client.post("/api/assistant/jobs", json=LEAD, headers={"X-Forwarded-For": "a"})
    assert first.status_code == 201
    # Honeypot submissions neither count toward nor get blocked by the cap.
    bot = {**LEAD, "website": "http://spam"}
    assert (
        client.post("/api/assistant/jobs", json=bot, headers={"X-Forwarded-For": "c"}).status_code
        == 201
    )
    res = client.post("/api/assistant/jobs", json=LEAD, headers={"X-Forwarded-For": "b"})
    assert res.status_code == 429
    assert res.json() == {"detail": "daily_limit"}
    assert "Retry-After" in res.headers
    assert len(session.added) == 1


def test_job_lead_db_failure_is_503():
    fake = FakeSession(fail_commit=True)
    app.dependency_overrides[get_session] = lambda: fake
    res = client.post("/api/assistant/jobs", json=LEAD)
    assert res.status_code == 503
    assert fake.rollbacks == 1
    assert "db down" not in res.text
