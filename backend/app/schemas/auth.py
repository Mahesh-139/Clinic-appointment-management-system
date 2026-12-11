"""
Auth request/response contracts. Registration is patient-only — doctor
accounts are provisioned another way (see project scope notes), so there
is no DoctorRegisterRequest here.
"""

import uuid

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models.user import UserRole


def _validate_bcrypt_password(v: str) -> str:
    if len(v.encode("utf-8")) > 72:
        raise ValueError("Password must not exceed 72 bytes.")
    return v


def _validate_non_empty_name(v: str) -> str:
    cleaned = v.strip()
    if not cleaned:
        raise ValueError("Full name cannot be blank.")
    return cleaned


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    phone: str | None = None

    _check_name = field_validator("full_name")(_validate_non_empty_name)
    _check_password = field_validator("password")(_validate_bcrypt_password)


# Alias for explicit clarity
PatientRegisterRequest = RegisterRequest


class DoctorRegisterRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    phone: str | None = None
    specialization: str | None = Field(default=None, max_length=150)
    qualification: str | None = Field(default=None, max_length=150)
    experience_years: int | None = Field(default=None, ge=0)
    consultation_info: str | None = Field(default=None, max_length=255)
    photo_url: str | None = Field(default=None, max_length=500)
    admin_email: EmailStr | None = None
    admin_password: str | None = None

    _check_name = field_validator("full_name")(_validate_non_empty_name)
    _check_password = field_validator("password")(_validate_bcrypt_password)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str



class UserOut(BaseModel):
    id: uuid.UUID
    full_name: str
    email: EmailStr
    role: UserRole
    phone: str | None = None

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
