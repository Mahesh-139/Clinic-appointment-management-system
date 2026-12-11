"""
Regression tests for issues uncovered during the full-system bug audit:
- NotificationType lowercase enum values & atomic booking/notification writes
- Nonexistent doctor handling on booking & slots lookup (404, not 409)
- Past date / past time slot rejection in availability & booking/reschedule
- Availability schedule validation (invalid shift/break order, duplicate weekdays)
- Medical record / prescription rejection on cancelled appointments
- Bcrypt 72-byte password boundary validation (422, not 500)
- Static upload isolation for prescription documents
"""

import io
import os
import uuid
from datetime import date, datetime, time, timedelta
from unittest.mock import patch

import pytest

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_bug_audit.db")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-that-is-long-enough-for-sha256-hmac")
os.environ.setdefault("ENVIRONMENT", "test")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database.base import Base
from app.database.database import get_db
from app.database.seed_admin import ensure_initial_admin
from app.main import app as fastapi_app
import app.models  # noqa: F401
from app.models.notification import Notification, NotificationType


SQLITE_URL = "sqlite:///./test_bug_audit.db"
engine = create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session", autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    fastapi_app.dependency_overrides[get_db] = override_get_db
    yield
    Base.metadata.drop_all(bind=engine)
    fastapi_app.dependency_overrides.clear()
    engine.dispose()
    try:
        if os.path.exists("test_bug_audit.db"):
            os.remove("test_bug_audit.db")
    except Exception:
        pass


@pytest.fixture(scope="session")
def client(setup_db):
    with TestClient(fastapi_app) as c:
        yield c


def _next_weekday(target_weekday: int) -> date:
    today = date.today()
    days_ahead = (target_weekday - today.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    return today + timedelta(days=days_ahead)


class TestBugAuditRegressions:
    doctor_token = None
    doctor_id = None
    patient_token = None
    patient_id = None

    def test_setup_accounts(self, client):
        doc_resp = client.post(
            "/api/auth/register/doctor",
            json={
                "email": "audit.doctor@clinic.com",
                "password": "Password123!",
                "full_name": "Dr. Audit Specialist",
                "specialization": "Cardiology",
                "qualification": "MD",
                "experience_years": 9,
                "admin_email": "maheshmbiradar5@gmail.com",
                "admin_password": "Mahesh@13",
            },
        )
        assert doc_resp.status_code == 201, doc_resp.text
        TestBugAuditRegressions.doctor_id = doc_resp.json()["id"]
        db = TestingSessionLocal()
        try:
            ensure_initial_admin(db)
        finally:
            db.close()
        admin_token = client.post(
            "/api/auth/login/admin",
            json={"email": "maheshmbiradar5@gmail.com", "password": "Mahesh@13"},
        ).json()["access_token"]
        assert (
            client.patch(
                f"/api/admin/doctors/{TestBugAuditRegressions.doctor_id}/approve",
                headers={"Authorization": f"Bearer {admin_token}"},
            ).status_code
            == 200
        )
        TestBugAuditRegressions.doctor_token = client.post(
            "/api/auth/login/doctor",
            json={"email": "audit.doctor@clinic.com", "password": "Password123!"},
        ).json()["access_token"]

        pat_resp = client.post(
            "/api/auth/register/patient",
            json={
                "email": "audit.patient@example.com",
                "password": "Password123!",
                "full_name": "Audit Patient",
            },
        )
        assert pat_resp.status_code == 201, pat_resp.text
        TestBugAuditRegressions.patient_id = pat_resp.json()["id"]
        TestBugAuditRegressions.patient_token = client.post(
            "/api/auth/login/patient",
            json={"email": "audit.patient@example.com", "password": "Password123!"},
        ).json()["access_token"]

    def test_notification_enum_uses_lowercase_values(self):
        enum_col = Notification.__table__.c.type.type
        assert enum_col.enums == [e.value for e in NotificationType]
        assert "appointment_confirmation" in enum_col.enums
        assert "consultation_completed" in enum_col.enums
        assert "prescription_added" in enum_col.enums
        assert "appointment_status_update" in enum_col.enums

    def test_password_over_72_bytes_returns_422(self, client):
        resp = client.post(
            "/api/auth/register/patient",
            json={
                "email": "longpass@example.com",
                "password": "A" * 80,
                "full_name": "Long Password User",
            },
        )
        assert resp.status_code == 422

    def test_nonexistent_doctor_booking_and_slots_return_404(self, client):
        fake_doctor_id = str(uuid.uuid4())
        next_monday = _next_weekday(0).isoformat()
        slots_resp = client.get(f"/api/availability/{fake_doctor_id}/slots?date={next_monday}")
        assert slots_resp.status_code == 404

        p_headers = {"Authorization": f"Bearer {TestBugAuditRegressions.patient_token}"}
        book_resp = client.post(
            "/api/appointments",
            headers=p_headers,
            json={
                "doctor_id": fake_doctor_id,
                "date": next_monday,
                "slot": "09:00:00",
                "reason_for_visit": "Checkup",
            },
        )
        assert book_resp.status_code == 404

    def test_past_date_rejected_for_slots_and_booking(self, client):
        yesterday = (date.today() - timedelta(days=1)).isoformat()
        slots_resp = client.get(
            f"/api/availability/{TestBugAuditRegressions.doctor_id}/slots?date={yesterday}"
        )
        assert slots_resp.status_code == 200
        assert slots_resp.json()["slots"] == []
        assert slots_resp.json()["all_slots"] == []

        p_headers = {"Authorization": f"Bearer {TestBugAuditRegressions.patient_token}"}
        book_resp = client.post(
            "/api/appointments",
            headers=p_headers,
            json={
                "doctor_id": str(TestBugAuditRegressions.doctor_id),
                "date": yesterday,
                "slot": "09:00:00",
            },
        )
        assert book_resp.status_code == 400

    def test_past_time_slot_today_excluded(self, client):
        today = date.today()
        d_headers = {"Authorization": f"Bearer {TestBugAuditRegressions.doctor_token}"}
        avail_resp = client.put(
            "/api/availability/me",
            headers=d_headers,
            json={
                "working_days": [
                    {
                        "day_of_week": today.weekday(),
                        "start_time": "08:00:00",
                        "end_time": "20:00:00",
                        "slot_duration_minutes": 30,
                    }
                ],
                "unavailable_dates": [],
            },
        )
        assert avail_resp.status_code == 204

        fake_now = datetime.combine(today, time(12, 0, 0))
        with patch("app.services.availability_service.datetime") as mock_dt:
            mock_dt.combine = datetime.combine
            mock_dt.now.return_value = fake_now
            slots_resp = client.get(
                f"/api/availability/{TestBugAuditRegressions.doctor_id}/slots?date={today.isoformat()}"
            )
            assert slots_resp.status_code == 200
            data = slots_resp.json()
            assert "09:00:00" not in [str(s) for s in data["slots"]]
            assert "12:30:00" in [str(s) for s in data["slots"]]

        # Restore Mon-Fri schedule for remaining tests
        client.put(
            "/api/availability/me",
            headers=d_headers,
            json={
                "working_days": [
                    {
                        "day_of_week": d,
                        "start_time": "09:00:00",
                        "end_time": "17:00:00",
                        "break_start": "13:00:00",
                        "break_end": "14:00:00",
                        "slot_duration_minutes": 30,
                    }
                    for d in range(5)
                ],
                "unavailable_dates": [],
            },
        )

    def test_availability_validation_rejects_invalid_windows_and_duplicates(self, client):
        d_headers = {"Authorization": f"Bearer {TestBugAuditRegressions.doctor_token}"}
        bad_shift = client.put(
            "/api/availability/me",
            headers=d_headers,
            json={
                "working_days": [
                    {
                        "day_of_week": 0,
                        "start_time": "17:00:00",
                        "end_time": "09:00:00",
                        "slot_duration_minutes": 30,
                    }
                ],
                "unavailable_dates": [],
            },
        )
        assert bad_shift.status_code == 422

        dup_day = client.put(
            "/api/availability/me",
            headers=d_headers,
            json={
                "working_days": [
                    {
                        "day_of_week": 0,
                        "start_time": "09:00:00",
                        "end_time": "12:00:00",
                        "slot_duration_minutes": 30,
                    },
                    {
                        "day_of_week": 0,
                        "start_time": "13:00:00",
                        "end_time": "17:00:00",
                        "slot_duration_minutes": 30,
                    },
                ],
                "unavailable_dates": [],
            },
        )
        assert dup_day.status_code == 422

        # Duplicate unavailable_dates should be safely deduplicated instead of 500
        dup_unavail = client.put(
            "/api/availability/me",
            headers=d_headers,
            json={
                "working_days": [
                    {
                        "day_of_week": d,
                        "start_time": "09:00:00",
                        "end_time": "17:00:00",
                        "break_start": "13:00:00",
                        "break_end": "14:00:00",
                        "slot_duration_minutes": 30,
                    }
                    for d in range(5)
                ],
                "unavailable_dates": ["2026-12-25", "2026-12-25"],
            },
        )
        assert dup_unavail.status_code == 204

    def test_booking_is_atomic_when_notification_fails(self, client):
        p_headers = {"Authorization": f"Bearer {TestBugAuditRegressions.patient_token}"}
        next_tuesday = _next_weekday(1).isoformat()

        with patch(
            "app.services.notification_service.notify_appointment_confirmation",
            side_effect=RuntimeError("simulated notification failure"),
        ):
            with pytest.raises(RuntimeError):
                client.post(
                    "/api/appointments",
                    headers=p_headers,
                    json={
                        "doctor_id": str(TestBugAuditRegressions.doctor_id),
                        "date": next_tuesday,
                        "slot": "11:00:00",
                        "reason_for_visit": "Atomicity test",
                    },
                )

        # Verify slot 11:00:00 was NOT committed to DB after notification failure
        appts = client.get("/api/appointments/me", headers=p_headers).json()
        assert not any(a["date"] == next_tuesday and a["time"] == "11:00:00" for a in appts)

    def test_cancelled_appointment_cannot_receive_record_or_prescription(self, client):
        p_headers = {"Authorization": f"Bearer {TestBugAuditRegressions.patient_token}"}
        d_headers = {"Authorization": f"Bearer {TestBugAuditRegressions.doctor_token}"}
        next_thursday = _next_weekday(3).isoformat()

        book_resp = client.post(
            "/api/appointments",
            headers=p_headers,
            json={
                "doctor_id": str(TestBugAuditRegressions.doctor_id),
                "date": next_thursday,
                "slot": "10:00:00",
                "reason_for_visit": "Cancel check",
            },
        )
        assert book_resp.status_code == 201
        appt_id = book_resp.json()["id"]

        cancel_resp = client.patch(f"/api/appointments/{appt_id}/cancel", headers=p_headers)
        assert cancel_resp.status_code == 200

        rec_resp = client.post(
            f"/api/medical-records/appointments/{appt_id}",
            headers=d_headers,
            json={"diagnosis": "Should fail"},
        )
        assert rec_resp.status_code == 400

        rx_resp = client.post(
            f"/api/prescriptions/appointments/{appt_id}",
            headers=d_headers,
            json={"medicines": [{"name": "Amoxicillin"}]},
        )
        assert rx_resp.status_code == 400

    def test_prescription_files_not_publicly_served_via_static_uploads(self, client):
        d_headers = {"Authorization": f"Bearer {TestBugAuditRegressions.doctor_token}"}
        upload_resp = client.post(
            f"/api/prescription-files/patient/{TestBugAuditRegressions.patient_id}",
            headers=d_headers,
            files={"file": ("secret_rx.pdf", io.BytesIO(b"%PDF-1.4 secret"), "application/pdf")},
        )
        assert upload_resp.status_code == 201
        file_url = upload_resp.json()["file_url"]
        filename = os.path.basename(file_url)

        anon_direct = client.get(f"/uploads/prescriptions/{filename}")
        assert anon_direct.status_code == 404
        anon_api_direct = client.get(f"/api/uploads/prescriptions/{filename}")
        assert anon_api_direct.status_code == 404

        disk_file = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "uploads", "prescriptions", filename)
        )
        if os.path.exists(disk_file):
            os.remove(disk_file)
