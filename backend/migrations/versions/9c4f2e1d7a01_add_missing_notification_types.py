"""add missing notification_type enum values

Revision ID: 9c4f2e1d7a01
Revises: 8a72a3b1f061
Create Date: 2026-12-03 19:35:00.000000

"""
from alembic import op


# revision identifiers, used by Alembic.
revision = "9c4f2e1d7a01"
down_revision = "8a72a3b1f061"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        with op.get_context().autocommit_block():
            op.execute("ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'consultation_completed'")
            op.execute("ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'prescription_added'")
            op.execute("ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'appointment_status_update'")


def downgrade() -> None:
    # PostgreSQL does not support dropping individual enum values in place safely.
    pass
