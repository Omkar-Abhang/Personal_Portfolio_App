from fastapi.testclient import TestClient

from app import db
from app.main import app

client = TestClient(app)


def test_liveness_does_not_need_database():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "db": "skipped", "version": "dev"}


def test_readiness_ok(monkeypatch):
    async def ok() -> bool:
        return True

    monkeypatch.setattr(db, "check_database", ok)
    res = client.get("/api/health/ready")
    assert res.status_code == 200
    assert res.json()["db"] == "ok"


def test_readiness_reports_database_down(monkeypatch):
    async def down() -> bool:
        return False

    monkeypatch.setattr(db, "check_database", down)
    res = client.get("/api/health/ready")
    assert res.status_code == 503
    assert res.json() == {"status": "degraded", "db": "down", "version": "dev"}
