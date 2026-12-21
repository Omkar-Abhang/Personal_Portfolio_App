from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base class for all ORM models. Import models here so Alembic autogenerate sees them."""


# Imported after Base is defined (the model modules import it from here).
from app.models.job_lead import JobLead  # noqa: E402, F401
