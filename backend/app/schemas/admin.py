import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models.doctor import DoctorApprovalStatus
from app.models.user import UserRole
from app.schemas.auth import _validate_bcrypt_password, _validate_non_empty_name
from app.schemas.bug_report import BugReportOut


class AdminDoctorOut(BaseModel):
    id: uuid.UUID
    full_name: str
    email: EmailStr
    phone: str | None = None
    specialization: str | None = None
    qualification: str | None = None
    experience_years: int | None = None
    consultation_info: str | None = None
    photo_url: str | None = None
    approval_status: DoctorApprovalStatus
    reviewed_at: datetime | None = None
    reviewed_by: uuid.UUID | None = None
    reviewer_name: str | None = None
    rejection_reason: str | None = None
    created_at: datetime


class DoctorRejectRequest(BaseModel):
    rejection_reason: str = Field(min_length=1, max_length=500)

    @field_validator("rejection_reason")
    @classmethod
    def check_reason(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Rejection reason is required.")
        return cleaned


class AdminActivityLogOut(BaseModel):
    id: uuid.UUID
    admin_id: uuid.UUID | None = None
    admin_name: str | None = None
    action: str
    entity_type: str
    related_record_id: uuid.UUID | None = None
    description: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminProfileOut(BaseModel):
    id: uuid.UUID
    full_name: str
    email: EmailStr
    phone: str | None = None
    role: UserRole
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=150)
    phone: str | None = Field(default=None, max_length=30)

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return _validate_non_empty_name(v)


class AdminPasswordChange(BaseModel):
    current_password: str = Field(min_length=1)
    new_password: str = Field(min_length=8, max_length=72)

    _check_new_password = field_validator("new_password")(_validate_bcrypt_password)


class AdminDashboardStatsOut(BaseModel):
    pending_doctors_count: int
    new_enquiries_count: int
    unresolved_bugs_count: int
    under_investigation_bugs_count: int
    resolved_issues_count: int
    recently_resolved_bugs: list[BugReportOut] = []
