from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base class for all ORM models. Import models here so Alembic autogenerate sees them."""


# Phase 1: from app.models.content import ...  # noqa: F401
