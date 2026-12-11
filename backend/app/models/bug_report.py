"""
Bug reports submitted by authenticated Patients and Doctors and triaged by Admin.
"""

import enum
import uuid
from datetime import datetime

from sqlalchemy import ForeignKey, String, Text, DateTime, func, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID

from app.database.base import Base
from app.models.user import UserRole


class BugCategory(str, enum.Enum):
    LOGIN = "login"
    APPOINTMENT_BOOKING = "appointment_booking"
    PROFILE = "profile"
    UI = "ui"
    TECHNICAL = "technical"
    OTHER = "other"


class BugStatus(str, enum.Enum):
    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    REJECTED = "rejected"
    CLOSED = "closed"


class BugReport(Base):
    __tablename__ = "bug_reports"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    reporter_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    reporter_role: Mapped[UserRole] = mapped_column(
        SAEnum(UserRole, name="user_role"), nullable=False, index=True
    )

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[BugCategory] = mapped_column(
        SAEnum(
            BugCategory,
            name="bug_category",
            values_callable=lambda obj: [e.value for e in obj],
        ),
        nullable=False,
        index=True,
    )
    description: Mapped[str] = mapped_column(Text, nullable=False)
    screenshot_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    screenshot_filename: Mapped[str | None] = mapped_column(String(255), nullable=True)

    status: Mapped[BugStatus] = mapped_column(
        SAEnum(
            BugStatus,
            name="bug_status",
            values_callable=lambda obj: [e.value for e in obj],
        ),
        default=BugStatus.SUBMITTED,
        nullable=False,
        index=True,
    )
    investigation_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    resolution_details: Mapped[str | None] = mapped_column(Text, nullable=True)
    assigned_admin_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    reporter: Mapped["User"] = relationship(foreign_keys=[reporter_id])
    assigned_admin: Mapped["User | None"] = relationship(foreign_keys=[assigned_admin_id])
