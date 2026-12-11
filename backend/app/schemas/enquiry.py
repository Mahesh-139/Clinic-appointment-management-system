import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models.enquiry import EnquiryStatus


class EnquiryCreate(BaseModel):
    sender_name: str = Field(min_length=1, max_length=150)
    sender_email: EmailStr
    subject: str | None = Field(default=None, max_length=255)
    message: str = Field(min_length=1, max_length=4000)

    @field_validator("sender_name", "message")
    @classmethod
    def check_non_blank(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned

    @field_validator("subject")
    @classmethod
    def clean_subject(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned or None


class EnquiryUpdate(BaseModel):
    status: EnquiryStatus | None = None
    admin_notes: str | None = Field(default=None, max_length=4000)


class EnquiryOut(BaseModel):
    id: uuid.UUID
    sender_name: str
    sender_email: EmailStr
    subject: str | None = None
    message: str
    status: EnquiryStatus
    admin_notes: str | None = None
    reviewed_by: uuid.UUID | None = None
    reviewer_name: str | None = None
    resolved_at: datetime | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
