"""add admin portal tables and doctor approval workflow

Revision ID: c2d3e4f5a6b7
Revises: a1b2c3d4e5f6
Create Date: 2026-12-07 21:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision = "c2d3e4f5a6b7"
down_revision = "a1b2c3d4e5f6"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    is_pg = bind.dialect.name == "postgresql"

    if is_pg:
        with op.get_context().autocommit_block():
            op.execute("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'ADMIN'")

    doctor_approval_enum = postgresql.ENUM(
        "pending", "approved", "rejected", name="doctor_approval_status", create_type=False
    )
    enquiry_status_enum = postgresql.ENUM(
        "new", "in_progress", "resolved", name="enquiry_status", create_type=False
    )
    bug_category_enum = postgresql.ENUM(
        "login",
        "appointment_booking",
        "profile",
        "ui",
        "technical",
        "other",
        name="bug_category",
        create_type=False,
    )
    bug_status_enum = postgresql.ENUM(
        "submitted",
        "under_review",
        "in_progress",
        "resolved",
        "rejected",
        "closed",
        name="bug_status",
        create_type=False,
    )
    user_role_enum = postgresql.ENUM(
        "PATIENT", "DOCTOR", "ADMIN", name="user_role", create_type=False
    )

    if is_pg:
        doctor_approval_enum.create(bind, checkfirst=True)
        enquiry_status_enum.create(bind, checkfirst=True)
        bug_category_enum.create(bind, checkfirst=True)
        bug_status_enum.create(bind, checkfirst=True)

    # 1. Add approval workflow columns to doctors (existing doctors are marked approved)
    op.add_column(
        "doctors",
        sa.Column(
            "approval_status",
            doctor_approval_enum,
            nullable=False,
            server_default="approved",
        ),
    )
    op.add_column(
        "doctors",
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "doctors",
        sa.Column(
            "reviewed_by",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
    )
    op.add_column(
        "doctors",
        sa.Column("rejection_reason", sa.String(length=500), nullable=True),
    )
    op.create_index("ix_doctors_approval_status", "doctors", ["approval_status"])

    if is_pg:
        op.execute("UPDATE doctors SET reviewed_at = NOW() WHERE approval_status = 'approved' AND reviewed_at IS NULL")
        op.alter_column("doctors", "approval_status", server_default="pending")

    # 2. enquiries table
    op.create_table(
        "enquiries",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("sender_name", sa.String(length=150), nullable=False),
        sa.Column("sender_email", sa.String(length=255), nullable=False),
        sa.Column("subject", sa.String(length=255), nullable=True),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("status", enquiry_status_enum, nullable=False, server_default="new"),
        sa.Column("admin_notes", sa.Text(), nullable=True),
        sa.Column(
            "reviewed_by",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_enquiries_sender_email", "enquiries", ["sender_email"])
    op.create_index("ix_enquiries_status", "enquiries", ["status"])

    # 3. bug_reports table
    op.create_table(
        "bug_reports",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "reporter_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("reporter_role", user_role_enum, nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("category", bug_category_enum, nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("screenshot_url", sa.String(length=500), nullable=True),
        sa.Column("screenshot_filename", sa.String(length=255), nullable=True),
        sa.Column("status", bug_status_enum, nullable=False, server_default="submitted"),
        sa.Column("investigation_notes", sa.Text(), nullable=True),
        sa.Column("resolution_details", sa.Text(), nullable=True),
        sa.Column(
            "assigned_admin_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_bug_reports_reporter_id", "bug_reports", ["reporter_id"])
    op.create_index("ix_bug_reports_reporter_role", "bug_reports", ["reporter_role"])
    op.create_index("ix_bug_reports_category", "bug_reports", ["category"])
    op.create_index("ix_bug_reports_status", "bug_reports", ["status"])

    # 4. admin_activity_logs table
    op.create_table(
        "admin_activity_logs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "admin_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("action", sa.String(length=100), nullable=False),
        sa.Column("entity_type", sa.String(length=50), nullable=False),
        sa.Column("related_record_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("description", sa.String(length=500), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_admin_activity_logs_admin_id", "admin_activity_logs", ["admin_id"])
    op.create_index("ix_admin_activity_logs_action", "admin_activity_logs", ["action"])
    op.create_index("ix_admin_activity_logs_related_record_id", "admin_activity_logs", ["related_record_id"])
    op.create_index("ix_admin_activity_logs_created_at", "admin_activity_logs", ["created_at"])


def downgrade() -> None:
    op.drop_table("admin_activity_logs")
    op.drop_table("bug_reports")
    op.drop_table("enquiries")
    op.drop_index("ix_doctors_approval_status", table_name="doctors")
    op.drop_column("doctors", "rejection_reason")
    op.drop_column("doctors", "reviewed_by")
    op.drop_column("doctors", "reviewed_at")
    op.drop_column("doctors", "approval_status")

    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("DROP TYPE IF EXISTS bug_status")
        op.execute("DROP TYPE IF EXISTS bug_category")
        op.execute("DROP TYPE IF EXISTS enquiry_status")
        op.execute("DROP TYPE IF EXISTS doctor_approval_status")
