import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from app.models.bug_report import BugCategory, BugStatus
from app.models.user import UserRole


class BugReportOut(BaseModel):
    id: uuid.UUID
    reporter_id: uuid.UUID
    reporter_name: str | None = None
    reporter_email: str | None = None
    reporter_role: UserRole
    title: str
    category: BugCategory
    description: str
    screenshot_url: str | None = None
    screenshot_filename: str | None = None
    has_screenshot: bool = False
    status: BugStatus
    investigation_notes: str | None = None
    resolution_details: str | None = None
    assigned_admin_id: uuid.UUID | None = None
    assigned_admin_name: str | None = None
    resolved_at: datetime | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class BugReportAdminUpdate(BaseModel):
    status: BugStatus | None = None
    investigation_notes: str | None = Field(default=None, max_length=4000)
    resolution_details: str | None = Field(default=None, max_length=4000)
