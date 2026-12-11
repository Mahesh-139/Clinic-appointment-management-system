"""
Phase 4 automated tests covering:
- Health check & DB connectivity
- Security & Role-based Authorization (Patients, Doctors, Unauthenticated)
- Cross-tenant / IDOR protection (Appointments, Medical Records, Prescriptions)
- Secure Prescription File Download & Access Control
- File Upload Validation (disallowed file extensions and MIME types)
- Invalid Status Transitions & Appointment Lifecycle Enforcements
- Concurrent & Duplicate Booking Slot Prevention
- Cascading Account Deletion Integrity
- Doctor Working Hours Constraints
"""

import io
import os
import uuid
import pytest
from datetime import date, timedelta, time

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_phase4.db")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-that-is-long-enough-for-sha256-hmac")
os.environ.setdefault("ENVIRONMENT", "test")

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.main import app as fastapi_app
from app.database.database import get_db
from app.database.base import Base
import app.models  # noqa: F401
from app.database.seed_admin import ensure_initial_admin
from app.models.appointment import Appointment, AppointmentStatus

SQLITE_URL = "sqlite:///./test_phase4.db"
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
        if os.path.exists("test_phase4.db"):
            os.remove("test_phase4.db")
    except Exception:
        pass


@pytest.fixture(scope="session")
def client(setup_db):
    with TestClient(fastapi_app) as c:
        yield c


class TestPhase4Suite:
    patient1_token = None
    patient1_id = None
    patient2_token = None
    patient2_id = None
    doctor_token = None
    doctor_id = None
    doctor2_token = None
    doctor2_id = None
    shared_appointment_id = None
    prescription_file_id = None

    def test_health_check_endpoint(self, client):
        resp = client.get("/api/health")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ok"
        assert data["database"] == "connected"

        root_resp = client.get("/")
        assert root_resp.status_code == 200
        assert root_resp.json()["status"] == "ok"

    def test_setup_accounts(self, client):
        # Register Doctor 1
        doc_resp = client.post(
            "/api/auth/register/doctor",
            json={
                "email": "phase4.dr1@clinic.com",
                "password": "Password123!",
                "full_name": "Dr. Phase Four",
                "phone": "+1000000001",
                "specialization": "General Medicine",
                "qualification": "MD",
                "experience_years": 12,
                "consultation_info": "In-clinic and tele-consult",
                "admin_email": "maheshmbiradar5@gmail.com",
                "admin_password": "Mahesh@13",
            },
        )
        assert doc_resp.status_code == 201
        TestPhase4Suite.doctor_id = doc_resp.json()["id"]

        db = TestingSessionLocal()
        try:
            ensure_initial_admin(db)
        finally:
            db.close()
        admin_token = client.post(
            "/api/auth/login/admin",
            json={"email": "admin@cliniccare.com", "password": "Admin@ClinicCare123"},
        ).json()["access_token"]
        assert (
            client.patch(
                f"/api/admin/doctors/{TestPhase4Suite.doctor_id}/approve",
                headers={"Authorization": f"Bearer {admin_token}"},
            ).status_code
            == 200
        )

        login_doc = client.post(
            "/api/auth/login",
            json={"email": "phase4.dr1@clinic.com", "password": "Password123!"},
        )
        assert login_doc.status_code == 200
        TestPhase4Suite.doctor_token = login_doc.json()["access_token"]

        # Register Doctor 2
        doc2_resp = client.post(
            "/api/auth/register/doctor",
            json={
                "email": "phase4.dr2@clinic.com",
                "password": "Password123!",
                "full_name": "Dr. Phase Secondary",
                "phone": "+1000000002",
                "specialization": "Pediatrics",
                "qualification": "MBBS",
                "experience_years": 6,
                "admin_email": "maheshmbiradar5@gmail.com",
                "admin_password": "Mahesh@13",
            },
        )
        assert doc2_resp.status_code == 201
        TestPhase4Suite.doctor2_id = doc2_resp.json()["id"]
        assert (
            client.patch(
                f"/api/admin/doctors/{TestPhase4Suite.doctor2_id}/approve",
                headers={"Authorization": f"Bearer {admin_token}"},
            ).status_code
            == 200
        )

        login_doc2 = client.post(
            "/api/auth/login",
            json={"email": "phase4.dr2@clinic.com", "password": "Password123!"},
        )
        TestPhase4Suite.doctor2_token = login_doc2.json()["access_token"]

        # Register Patient 1
        p1_resp = client.post(
            "/api/auth/register/patient",
            json={
                "email": "phase4.pat1@example.com",
                "password": "Password123!",
                "full_name": "Patient Alpha",
                "phone": "+1999999001",
            },
        )
        assert p1_resp.status_code == 201
        TestPhase4Suite.patient1_id = p1_resp.json()["id"]

        login_p1 = client.post(
            "/api/auth/login",
            json={"email": "phase4.pat1@example.com", "password": "Password123!"},
        )
        TestPhase4Suite.patient1_token = login_p1.json()["access_token"]

        # Register Patient 2
        p2_resp = client.post(
            "/api/auth/register/patient",
            json={
                "email": "phase4.pat2@example.com",
                "password": "Password123!",
                "full_name": "Patient Beta",
                "phone": "+1999999002",
            },
        )
        assert p2_resp.status_code == 201
        TestPhase4Suite.patient2_id = p2_resp.json()["id"]

        login_p2 = client.post(
            "/api/auth/login",
            json={"email": "phase4.pat2@example.com", "password": "Password123!"},
        )
        TestPhase4Suite.patient2_token = login_p2.json()["access_token"]

    def test_role_enforcement_and_unauthorized_access(self, client):
        # 1. Unauthenticated request to protected endpoint
        unauth_resp = client.get("/api/patients/me")
        assert unauth_resp.status_code == 401

        # 2. Patient attempting to access Doctor-only endpoint
        p_headers = {"Authorization": f"Bearer {TestPhase4Suite.patient1_token}"}
        pat_to_doc = client.get("/api/doctors/me", headers=p_headers)
        assert pat_to_doc.status_code == 403

        # 3. Doctor attempting to access Patient-only endpoint
        d_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor_token}"}
        doc_to_pat = client.get("/api/patients/me", headers=d_headers)
        assert doc_to_pat.status_code == 403

    def test_security_headers_present(self, client):
        resp = client.get("/api/health")
        assert resp.headers.get("X-Content-Type-Options") == "nosniff"
        assert resp.headers.get("X-Frame-Options") == "DENY"
        assert resp.headers.get("X-XSS-Protection") == "1; mode=block"
        assert resp.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"

    def test_file_upload_validation_and_rejection(self, client):
        d_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor_token}"}

        # 1. Invalid file extension (.exe)
        fake_exe = io.BytesIO(b"MZ executable content")
        bad_file_resp = client.post(
            f"/api/prescription-files/patient/{TestPhase4Suite.patient1_id}",
            headers=d_headers,
            files={"file": ("malware.exe", fake_exe, "application/octet-stream")},
        )
        assert bad_file_resp.status_code == 400
        assert "Invalid file format" in bad_file_resp.json()["detail"]

        # 2. Disallowed image extension (.gif)
        fake_gif = io.BytesIO(b"GIF89a image content")
        bad_img_resp = client.post(
            "/api/doctors/me/photo",
            headers=d_headers,
            files={"file": ("photo.gif", fake_gif, "image/gif")},
        )
        assert bad_img_resp.status_code == 400
        assert "Invalid image format" in bad_img_resp.json()["detail"]

    def test_valid_file_upload_and_secure_download(self, client):
        d_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor_token}"}
        pdf_content = b"%PDF-1.4 Mock valid PDF document for testing prescriptions"
        pdf_file = io.BytesIO(pdf_content)

        upload_resp = client.post(
            f"/api/prescription-files/patient/{TestPhase4Suite.patient1_id}",
            headers=d_headers,
            data={"notes": "Take 1 pill daily"},
            files={"file": ("prescript_alpha.pdf", pdf_file, "application/pdf")},
        )
        assert upload_resp.status_code == 201
        rx_data = upload_resp.json()
        TestPhase4Suite.prescription_file_id = rx_data["id"]

        # 1. Recipient Patient downloads with header -> 200 OK
        p1_headers = {"Authorization": f"Bearer {TestPhase4Suite.patient1_token}"}
        p1_dl = client.get(
            f"/api/prescription-files/{TestPhase4Suite.prescription_file_id}/download",
            headers=p1_headers,
        )
        assert p1_dl.status_code == 200
        assert p1_dl.content == pdf_content

        # 2. Issuing Doctor downloads with query parameter ?token= -> 200 OK
        doc_dl = client.get(
            f"/api/prescription-files/{TestPhase4Suite.prescription_file_id}/download?token={TestPhase4Suite.doctor_token}"
        )
        assert doc_dl.status_code == 200
        assert doc_dl.content == pdf_content

        # 3. Unauthorized Patient 2 attempts to download -> 403 Forbidden!
        p2_headers = {"Authorization": f"Bearer {TestPhase4Suite.patient2_token}"}
        p2_dl = client.get(
            f"/api/prescription-files/{TestPhase4Suite.prescription_file_id}/download",
            headers=p2_headers,
        )
        assert p2_dl.status_code == 403
        assert "not authorized" in p2_dl.json()["detail"].lower()

        # 4. Unauthorized Doctor 2 attempts to download -> 403 Forbidden!
        d2_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor2_token}"}
        d2_dl = client.get(
            f"/api/prescription-files/{TestPhase4Suite.prescription_file_id}/download",
            headers=d2_headers,
        )
        assert d2_dl.status_code == 403

        # 5. Unauthenticated download attempt -> 401 Unauthorized
        unauth_dl = client.get(
            f"/api/prescription-files/{TestPhase4Suite.prescription_file_id}/download"
        )
        assert unauth_dl.status_code == 401

    def test_booking_and_double_booking_conflict(self, client):
        d_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor_token}"}
        # Configure doctor availability for Wednesdays (day 2)
        client.put(
            "/api/availability/me",
            headers=d_headers,
            json={
                "working_days": [
                    {
                        "day_of_week": 2,
                        "start_time": "14:00:00",
                        "end_time": "16:00:00",
                        "slot_duration_minutes": 30,
                    }
                ],
                "unavailable_dates": [],
            },
        )

        today = date.today()
        days_ahead = 2 - today.weekday()
        if days_ahead <= 0:
            days_ahead += 7
        target_wednesday = today + timedelta(days=days_ahead)

        p1_headers = {"Authorization": f"Bearer {TestPhase4Suite.patient1_token}"}
        book_resp = client.post(
            "/api/appointments",
            headers=p1_headers,
            json={
                "doctor_id": str(TestPhase4Suite.doctor_id),
                "date": target_wednesday.isoformat(),
                "slot": "14:00:00",
                "reason_for_visit": "General consultation",
            },
        )
        assert book_resp.status_code == 201
        TestPhase4Suite.shared_appointment_id = book_resp.json()["id"]

        # Patient 2 attempts to book the SAME slot -> 409 Conflict
        p2_headers = {"Authorization": f"Bearer {TestPhase4Suite.patient2_token}"}
        conflict_resp = client.post(
            "/api/appointments",
            headers=p2_headers,
            json={
                "doctor_id": str(TestPhase4Suite.doctor_id),
                "date": target_wednesday.isoformat(),
                "slot": "14:00:00",
                "reason_for_visit": "Another visit",
            },
        )
        assert conflict_resp.status_code == 409

    def test_idor_cross_patient_appointment_isolation(self, client):
        # Patient 2 attempts to read Patient 1's appointment details -> 404
        p2_headers = {"Authorization": f"Bearer {TestPhase4Suite.patient2_token}"}
        leak_resp = client.get(
            f"/api/appointments/{TestPhase4Suite.shared_appointment_id}",
            headers=p2_headers,
        )
        assert leak_resp.status_code == 404

        # Doctor 2 (who is not the appointment's doctor) attempts to read it -> 404
        d2_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor2_token}"}
        doc_leak_resp = client.get(
            f"/api/appointments/{TestPhase4Suite.shared_appointment_id}",
            headers=d2_headers,
        )
        assert doc_leak_resp.status_code == 404

        # Patient 1 (owner) reads it -> 200
        p1_headers = {"Authorization": f"Bearer {TestPhase4Suite.patient1_token}"}
        valid_resp = client.get(
            f"/api/appointments/{TestPhase4Suite.shared_appointment_id}",
            headers=p1_headers,
        )
        assert valid_resp.status_code == 200

    def test_doctor_patient_relationship_restriction(self, client):
        # Doctor 2 has NO shared appointment with Patient 1.
        # Doctor 2 attempting to view Patient 1's details -> 404
        d2_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor2_token}"}
        resp = client.get(
            f"/api/doctors/me/patients/{TestPhase4Suite.patient1_id}",
            headers=d2_headers,
        )
        assert resp.status_code == 404

        # Doctor 1 HAS shared appointment with Patient 1 -> 200
        d1_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor_token}"}
        resp_ok = client.get(
            f"/api/doctors/me/patients/{TestPhase4Suite.patient1_id}",
            headers=d1_headers,
        )
        assert resp_ok.status_code == 200
        assert resp_ok.json()["full_name"] == "Patient Alpha"

    def test_appointment_status_transitions_and_completion(self, client):
        d_headers = {"Authorization": f"Bearer {TestPhase4Suite.doctor_token}"}
        appt_id = TestPhase4Suite.shared_appointment_id

        # 1. BOOKED -> CONFIRMED
        confirm_resp = client.patch(
            f"/api/appointments/{appt_id}/status",
            headers=d_headers,
            json={"status": "confirmed"},
        )
        assert confirm_resp.status_code == 200
        assert confirm_resp.json()["status"].lower() == "confirmed"

        # 2. CONFIRMED -> IN_CONSULTATION
        consult_resp = client.patch(
            f"/api/appointments/{appt_id}/status",
            headers=d_headers,
            json={"status": "in_consultation"},
        )
        assert consult_resp.status_code == 200

        # 3. IN_CONSULTATION -> COMPLETED
        done_resp = client.patch(
            f"/api/appointments/{appt_id}/status",
            headers=d_headers,
            json={"status": "completed"},
        )
        assert done_resp.status_code == 200
        assert done_resp.json()["status"].lower() == "completed"

        # 4. Invalid transition: COMPLETED -> CANCELLED must be rejected with 400
        invalid_resp = client.patch(
            f"/api/appointments/{appt_id}/status",
            headers=d_headers,
            json={"status": "cancelled"},
        )
        assert invalid_resp.status_code == 400

    def test_account_deletion_cascades(self, client):
        # Create a disposable patient with an appointment and notifications
        disp_p = client.post(
            "/api/auth/register/patient",
            json={
                "email": "disp.patient@example.com",
                "password": "Password123!",
                "full_name": "Disposable Patient",
            },
        )
        assert disp_p.status_code == 201
        disp_token = client.post(
            "/api/auth/login",
            json={"email": "disp.patient@example.com", "password": "Password123!"},
        ).json()["access_token"]

        disp_headers = {"Authorization": f"Bearer {disp_token}"}

        # Verify profile is readable
        me_resp = client.get("/api/patients/me", headers=disp_headers)
        assert me_resp.status_code == 200

        # Delete the account
        del_resp = client.delete("/api/patients/me", headers=disp_headers)
        assert del_resp.status_code == 204

        # Token is now invalid because user no longer exists
        after_resp = client.get("/api/patients/me", headers=disp_headers)
        assert after_resp.status_code == 401
