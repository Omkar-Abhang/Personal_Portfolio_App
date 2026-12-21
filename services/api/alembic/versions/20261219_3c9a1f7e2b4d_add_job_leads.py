"""add job_leads

Revision ID: 3c9a1f7e2b4d
Revises: 6ff503eb354d
Create Date: 2026-12-19 00:00:00

Hand-written (no database was available to autogenerate against); mirrors app/models/job_lead.py.
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "3c9a1f7e2b4d"
down_revision: str | None = "6ff503eb354d"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "job_leads",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("role", sa.String(length=120), nullable=False),
        sa.Column("company", sa.String(length=120), nullable=False),
        sa.Column("jd_url", sa.String(length=500), nullable=True),
        sa.Column("contact_name", sa.String(length=120), nullable=False),
        sa.Column("contact_email", sa.String(length=254), nullable=False),
        sa.Column("message", sa.Text(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )


def downgrade() -> None:
    op.drop_table("job_leads")
