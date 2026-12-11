"""
Doctor availability configuration + the computed slots response patients
see. WeeklyAvailabilityDay mirrors one row of doctor_availability; the
frontend's AvailabilityManagement page submits one entry per selected
working day.
"""

import uuid
from datetime import date, time

from pydantic import BaseModel, Field, field_validator, model_validator


class WeeklyAvailabilityDay(BaseModel):
    day_of_week: int = Field(ge=0, le=6)  # 0 = Monday ... 6 = Sunday
    start_time: time
    end_time: time
    break_start: time | None = None
    break_end: time | None = None
    slot_duration_minutes: int = Field(default=30, gt=0, le=240)

    @model_validator(mode="after")
    def validate_times(self):
        if self.start_time >= self.end_time:
            raise ValueError("Shift start_time must be strictly before end_time.")
        if (self.break_start is None) != (self.break_end is None):
            raise ValueError("Both break_start and break_end must be provided together.")
        if self.break_start is not None and self.break_end is not None:
            if self.break_start >= self.break_end:
                raise ValueError("break_start must be strictly before break_end.")
            if self.break_start < self.start_time or self.break_end > self.end_time:
                raise ValueError("Break window must fall within working hours.")
        return self


class AvailabilityUpdate(BaseModel):
    working_days: list[WeeklyAvailabilityDay]
    unavailable_dates: list[date] = []

    @field_validator("working_days")
    @classmethod
    def check_unique_days(cls, v: list[WeeklyAvailabilityDay]):
        seen = set()
        for day in v:
            if day.day_of_week in seen:
                raise ValueError(f"Duplicate day_of_week: {day.day_of_week}")
            seen.add(day.day_of_week)
        return v

    @field_validator("unavailable_dates")
    @classmethod
    def deduplicate_dates(cls, v: list[date]):
        return sorted(set(v))


class AvailabilityOut(BaseModel):
    doctor_id: uuid.UUID
    working_days: list[WeeklyAvailabilityDay]
    unavailable_dates: list[date]


class SlotDetail(BaseModel):
    time: str
    available: bool


class AvailableSlotsResponse(BaseModel):
    doctor_id: uuid.UUID
    date: date
    slots: list[time]
    all_slots: list[SlotDetail] = []
