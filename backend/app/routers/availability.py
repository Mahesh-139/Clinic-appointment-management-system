"""
Two audiences: the doctor configuring their own schedule (PUT /me), and
anyone checking what's bookable (GET /{doctor_id}/slots) — kept public
since browsing availability doesn't require an account, only booking does.
"""

import uuid
from datetime import date as date_type

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.doctor import Doctor, DoctorApprovalStatus
from app.models.user import User
from app.schemas.availability import AvailabilityUpdate, AvailabilityOut, AvailableSlotsResponse
from app.auth.permissions import require_doctor
from app.services import availability_service

router = APIRouter(prefix="/availability", tags=["availability"])


@router.get("/me", response_model=AvailabilityOut)
def get_my_availability(
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
):
    return availability_service.get_doctor_availability(db, current_user.id)


@router.put("/me", status_code=204)
def set_my_availability(
    payload: AvailabilityUpdate,
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
):
    availability_service.set_doctor_availability(db, current_user.id, payload)
    return None


@router.get("/{doctor_id}/slots", response_model=AvailableSlotsResponse)
def get_available_slots(
    doctor_id: uuid.UUID,
    date: date_type = Query(...),
    db: Session = Depends(get_db),
):
    doctor = db.get(Doctor, doctor_id)
    if (
        doctor is None
        or doctor.user is None
        or not doctor.user.is_active
        or doctor.approval_status != DoctorApprovalStatus.APPROVED
    ):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found.")
    slots, all_slots = availability_service.get_slots_detail(db, doctor_id, date)
    return AvailableSlotsResponse(doctor_id=doctor_id, date=date, slots=slots, all_slots=all_slots)
