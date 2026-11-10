"""
Appointment request/response contracts.

Note: slot validity (working hours, breaks, existing bookings) is never
trusted from the client — AppointmentCreate/AppointmentRescheduleRequest
carry only the doctor's chosen date + slot, and
app/services/appointment_service.py re-validates against the database
before writing anything.
"""

import uuid
from datetime import date, time, datetime

from pydantic import BaseModel, model_validator

from app.models.appointment import AppointmentStatus


class AppointmentCreate(BaseModel):
    doctor_id: uuid.UUID | None = None
    date: date
    slot: time  # start time of the chosen slot; end_time is derived server-side
    reason_for_visit: str | None = None

    @model_validator(mode="before")
    @classmethod
    def handle_camel_case(cls, data):
        if isinstance(data, dict):
            if "doctorId" in data and "doctor_id" not in data:
                data["doctor_id"] = data["doctorId"]
            if "reasonForVisit" in data and "reason_for_visit" not in data:
                data["reason_for_visit"] = data["reasonForVisit"]
        return data


class AppointmentRescheduleRequest(BaseModel):
    date: date
    slot: time


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus


class AppointmentOut(BaseModel):
    id: uuid.UUID
    patient_id: uuid.UUID
    doctor_id: uuid.UUID
    # Resolved server-side to "the other party's name" so both the patient
    # and doctor views can reuse the same shape and the same AppointmentCard.
    counterpart_name: str
    date: date
    time: time
    status: AppointmentStatus
    reason_for_visit: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}
