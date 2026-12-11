"""backfill missing doctor and patient profile rows

Revision ID: a1b2c3d4e5f6
Revises: 9c4f2e1d7a01
Create Date: 2026-12-03 19:45:00.000000

"""
from alembic import op


# revision identifiers, used by Alembic.
revision = "a1b2c3d4e5f6"
down_revision = "9c4f2e1d7a01"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute(
            """
            INSERT INTO doctors (id)
            SELECT u.id
            FROM users u
            LEFT JOIN doctors d ON d.id = u.id
            WHERE u.role = 'DOCTOR' AND d.id IS NULL
            """
        )
        op.execute(
            """
            INSERT INTO patients (id)
            SELECT u.id
            FROM users u
            LEFT JOIN patients p ON p.id = u.id
            WHERE u.role = 'PATIENT' AND p.id IS NULL
            """
        )


def downgrade() -> None:
    # Do not delete profile rows on downgrade to avoid data loss.
    pass
