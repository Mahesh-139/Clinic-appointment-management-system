"""
Comprehensive integration tests for:
- Admin authentication, role-gating, and profile/password management
- Doctor registration pending/approved/rejected workflow and booking/listing restrictions
- Public Contact enquiry submission and Admin enquiry triage
- Patient & Doctor bug reporting, screenshot upload validation/security, and Admin triage
- Admin dashboard database statistics and administrative activity audit logs
"""

import io
import os
from datetime import date, timedelta

import pytest

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_admin_portal.db")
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


SQLITE_URL = "sqlite:///./test_admin_portal.db"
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
    db = TestingSessionLocal()
    try:
        ensure_initial_admin(db)
    finally:
        db.close()
    fastapi_app.dependency_overrides[get_db] = override_get_db
    yield
    Base.metadata.drop_all(bind=engine)
    fastapi_app.dependency_overrides.clear()
    engine.dispose()
    try:
        if os.path.exists("test_admin_portal.db"):
            os.remove("test_admin_portal.db")
    except Exception:
        pass


@pytest.fixture(scope="session")
def client(setup_db):
    with TestClient(fastapi_app) as c:
        yield c


def _next_weekday(target_wd: int) -> str:
    today = date.today()
    days_ahead = (target_wd - today.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    return (today + timedelta(days=days_ahead)).isoformat()


class TestAdminPortalSuite:
    admin_token = None
    patient1_token = None
    patient2_token = None
    pending_doctor_id = None
    rejected_doctor_id = None
    approved_doctor_token = None
    enquiry_id = None
    patient_bug_id = None
    doctor_bug_id = None
    screenshot_disk_file = None

    def test_admin_auth_and_no_public_registration(self, client):
        # No public admin registration route exists
        reg_resp = client.post(
            "/api/auth/register/admin",
            json={"email": "rogue@admin.com", "password": "Password123!", "full_name": "Rogue"},
        )
        assert reg_resp.status_code in (404, 405)

        # Seeded admin logs in cleanly via /api/auth/login/admin
        login_resp = client.post(
            "/api/auth/login/admin",
            json={"email": "admin@cliniccare.com", "password": "Admin@ClinicCare123"},
        )
        assert login_resp.status_code == 200, login_resp.text
        data = login_resp.json()
        assert data["user"]["role"] == "admin"
        TestAdminPortalSuite.admin_token = data["access_token"]

        me_resp = client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {TestAdminPortalSuite.admin_token}"},
        )
        assert me_resp.status_code == 200
        assert me_resp.json()["role"] == "admin"

        # Logout works cleanly
        logout_resp = client.post("/api/auth/logout")
        assert logout_resp.status_code == 204

    def test_register_patients_and_route_restrictions(self, client):
        p1 = client.post(
            "/api/auth/register/patient",
            json={
                "email": "admin.pat1@example.com",
                "password": "Password123!",
                "full_name": "Admin Test Patient One",
            },
        )
        assert p1.status_code == 201
        TestAdminPortalSuite.patient1_token = client.post(
            "/api/auth/login/patient",
            json={"email": "admin.pat1@example.com", "password": "Password123!"},
        ).json()["access_token"]

        p2 = client.post(
            "/api/auth/register/patient",
            json={
                "email": "admin.pat2@example.com",
                "password": "Password123!",
                "full_name": "Admin Test Patient Two",
            },
        )
        assert p2.status_code == 201
        TestAdminPortalSuite.patient2_token = client.post(
            "/api/auth/login/patient",
            json={"email": "admin.pat2@example.com", "password": "Password123!"},
        ).json()["access_token"]

        # Unauthenticated admin request -> 401
        assert client.get("/api/admin/dashboard/stats").status_code == 401

        # Patient cannot access admin routes or login as admin
        assert (
            client.get(
                "/api/admin/dashboard/stats",
                headers={"Authorization": f"Bearer {TestAdminPortalSuite.patient1_token}"},
            ).status_code
            == 403
        )
        assert (
            client.post(
                "/api/auth/login/admin",
                json={"email": "admin.pat1@example.com", "password": "Password123!"},
            ).status_code
            == 401
        )

    def test_doctor_pending_workflow_and_access_gates(self, client):
        # Register 2 doctors without admin password (public registration -> Pending)
        d1 = client.post(
            "/api/auth/register/doctor",
            json={
                "email": "pending.dr1@clinic.com",
                "password": "Password123!",
                "full_name": "Dr. Pending First",
                "specialization": "Dermatology",
                "qualification": "MD",
                "experience_years": 7,
                "consultation_info": "In-clinic",
            },
        )
        assert d1.status_code == 201, d1.text
        doc1_id = d1.json()["id"]
        TestAdminPortalSuite.pending_doctor_id = doc1_id

        d2 = client.post(
            "/api/auth/register/doctor",
            json={
                "email": "pending.dr2@clinic.com",
                "password": "Password123!",
                "full_name": "Dr. Rejected Second",
                "specialization": "Neurology",
                "qualification": "MBBS",
                "experience_years": 3,
            },
        )
        assert d2.status_code == 201, d2.text
        doc2_id = d2.json()["id"]
        TestAdminPortalSuite.rejected_doctor_id = doc2_id

        # Pending doctor cannot log in via doctor or general login
        assert (
            client.post(
                "/api/auth/login/doctor",
                json={"email": "pending.dr1@clinic.com", "password": "Password123!"},
            ).status_code
            == 403
        )
        assert (
            client.post(
                "/api/auth/login",
                json={"email": "pending.dr1@clinic.com", "password": "Password123!"},
            ).status_code
            == 403
        )

        # Pending doctor is excluded from public doctor search & detail & slots
        public_list = client.get("/api/doctors").json()
        assert all(d["id"] not in (doc1_id, doc2_id) for d in public_list)
        assert client.get(f"/api/doctors/{doc1_id}").status_code == 404

        next_mon = _next_weekday(0)
        assert client.get(f"/api/availability/{doc1_id}/slots?date={next_mon}").status_code == 404

        # Patient cannot book appointment with pending doctor
        book_pending = client.post(
            "/api/appointments",
            headers={"Authorization": f"Bearer {TestAdminPortalSuite.patient1_token}"},
            json={"doctor_id": doc1_id, "date": next_mon, "slot": "09:00:00"},
        )
        assert book_pending.status_code == 400

        # Admin lists pending doctors
        admin_hdr = {"Authorization": f"Bearer {TestAdminPortalSuite.admin_token}"}
        pending_list = client.get("/api/admin/doctors?status=pending", headers=admin_hdr).json()
        assert any(d["id"] == doc1_id and d["approval_status"] == "pending" for d in pending_list)

        # Admin rejects doctor 2 (blank reason -> 422, valid reason -> 200)
        assert (
            client.patch(
                f"/api/admin/doctors/{doc2_id}/reject",
                headers=admin_hdr,
                json={"rejection_reason": "   "},
            ).status_code
            == 422
        )
        rej_resp = client.patch(
            f"/api/admin/doctors/{doc2_id}/reject",
            headers=admin_hdr,
            json={"rejection_reason": "Unverified license registration number."},
        )
        assert rej_resp.status_code == 200
        rej_data = rej_resp.json()
        assert rej_data["approval_status"] == "rejected"
        assert rej_data["rejection_reason"] == "Unverified license registration number."
        assert rej_data["reviewed_at"] is not None

        # Rejected doctor still blocked from login & appointments
        rej_login = client.post(
            "/api/auth/login/doctor",
            json={"email": "pending.dr2@clinic.com", "password": "Password123!"},
        )
        assert rej_login.status_code == 403
        assert "Unverified license" in rej_login.json()["detail"]

        # Admin approves doctor 1
        app_resp = client.patch(f"/api/admin/doctors/{doc1_id}/approve", headers=admin_hdr)
        assert app_resp.status_code == 200
        assert app_resp.json()["approval_status"] == "approved"
        assert app_resp.json()["reviewed_at"] is not None

        # Approved doctor can now log in, access protected endpoints, appear in listings, and receive bookings
        doc_login = client.post(
            "/api/auth/login/doctor",
            json={"email": "pending.dr1@clinic.com", "password": "Password123!"},
        )
        assert doc_login.status_code == 200
        doc_token = doc_login.json()["access_token"]
        TestAdminPortalSuite.approved_doctor_token = doc_token
        doc_hdr = {"Authorization": f"Bearer {doc_token}"}

        assert client.get("/api/doctors/me", headers=doc_hdr).status_code == 200
        assert client.get("/api/admin/doctors", headers=doc_hdr).status_code == 403
        # Doctor cannot approve themselves (or anyone)
        assert client.patch(f"/api/admin/doctors/{doc2_id}/approve", headers=doc_hdr).status_code == 403

        public_after = client.get("/api/doctors").json()
        assert any(d["id"] == doc1_id for d in public_after)
        assert all(d["id"] != doc2_id for d in public_after)

        book_approved = client.post(
            "/api/appointments",
            headers={"Authorization": f"Bearer {TestAdminPortalSuite.patient1_token}"},
            json={"doctor_id": doc1_id, "date": next_mon, "slot": "09:00:00"},
        )
        assert book_approved.status_code == 201

    def test_contact_enquiry_submission_and_admin_management(self, client):
        # Blank message rejected
        assert (
            client.post(
                "/api/enquiries",
                json={"sender_name": "Jane", "sender_email": "jane@example.com", "message": "   "},
            ).status_code
            == 422
        )

        # Valid enquiry saved
        enq_resp = client.post(
            "/api/enquiries",
            json={
                "sender_name": "Jane Visitor",
                "sender_email": "jane@example.com",
                "subject": "Parking hours",
                "message": "Is patient parking open on Saturdays?",
            },
        )
        assert enq_resp.status_code == 201, enq_resp.text
        enq = enq_resp.json()
        assert enq["status"] == "new"
        TestAdminPortalSuite.enquiry_id = enq["id"]

        # Patient/Doctor blocked from viewing admin enquiries
        assert (
            client.get(
                "/api/admin/enquiries",
                headers={"Authorization": f"Bearer {TestAdminPortalSuite.patient1_token}"},
            ).status_code
            == 403
        )

        # Admin views & updates enquiry -> Resolved
        admin_hdr = {"Authorization": f"Bearer {TestAdminPortalSuite.admin_token}"}
        all_enq = client.get("/api/admin/enquiries?status=new", headers=admin_hdr).json()
        assert any(e["id"] == enq["id"] for e in all_enq)

        upd = client.patch(
            f"/api/admin/enquiries/{enq['id']}",
            headers=admin_hdr,
            json={"status": "resolved", "admin_notes": "Confirmed Saturday parking open 8am-8pm."},
        )
        assert upd.status_code == 200
        upd_data = upd.json()
        assert upd_data["status"] == "resolved"
        assert upd_data["resolved_at"] is not None
        assert "Saturday parking" in upd_data["admin_notes"]

    def test_bug_reporting_workflow_screenshots_and_isolation(self, client):
        p1_hdr = {"Authorization": f"Bearer {TestAdminPortalSuite.patient1_token}"}
        p2_hdr = {"Authorization": f"Bearer {TestAdminPortalSuite.patient2_token}"}
        doc_hdr = {"Authorization": f"Bearer {TestAdminPortalSuite.approved_doctor_token}"}
        admin_hdr = {"Authorization": f"Bearer {TestAdminPortalSuite.admin_token}"}

        # 1. Invalid screenshot rejected (400)
        bad_shot = client.post(
            "/api/bug-reports",
            headers=p1_hdr,
            data={
                "title": "Bad attachment test",
                "category": "ui",
                "description": "Should fail due to .exe file",
            },
            files={"screenshot": ("bad.exe", io.BytesIO(b"MZ"), "application/octet-stream")},
        )
        assert bad_shot.status_code == 400

        # 2. Patient submits bug with valid PNG screenshot
        png_bytes = b"\x89PNG\r\n\x1a\nFakePNGDataForBugScreenshot"
        p_bug_resp = client.post(
            "/api/bug-reports",
            headers=p1_hdr,
            data={
                "title": "Calendar highlight misalignment",
                "category": "appointment_booking",
                "description": "Highlighted visit dot looks slightly off-center on mobile.",
            },
            files={"screenshot": ("calendar_bug.png", io.BytesIO(png_bytes), "image/png")},
        )
        assert p_bug_resp.status_code == 201, p_bug_resp.text
        p_bug = p_bug_resp.json()
        assert p_bug["reporter_role"] == "patient"
        assert p_bug["status"] == "submitted"
        assert p_bug["has_screenshot"] is True
        TestAdminPortalSuite.patient_bug_id = p_bug["id"]

        filename = os.path.basename(p_bug["screenshot_url"])
        TestAdminPortalSuite.screenshot_disk_file = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "uploads", "bug_screenshots", filename)
        )

        # Static path must NOT be served publicly
        assert client.get(f"/uploads/bug_screenshots/{filename}").status_code == 404

        # 3. Doctor submits bug without screenshot
        d_bug_resp = client.post(
            "/api/bug-reports",
            headers=doc_hdr,
            data={
                "title": "Prescription upload slow feedback",
                "category": "technical",
                "description": "Spinner stays brief after uploading a large PDF.",
            },
        )
        assert d_bug_resp.status_code == 201, d_bug_resp.text
        d_bug = d_bug_resp.json()
        assert d_bug["reporter_role"] == "doctor"
        assert d_bug["has_screenshot"] is False
        TestAdminPortalSuite.doctor_bug_id = d_bug["id"]

        # 4. Reporter isolation: Patient 2 & Doctor cannot read Patient 1's report or screenshot
        assert client.get(f"/api/bug-reports/{p_bug['id']}", headers=p2_hdr).status_code == 403
        assert client.get(f"/api/bug-reports/{p_bug['id']}/screenshot", headers=p2_hdr).status_code == 403
        assert client.get(f"/api/bug-reports/{p_bug['id']}", headers=doc_hdr).status_code == 403

        p2_mine = client.get("/api/bug-reports/me", headers=p2_hdr).json()
        assert p2_mine == []

        # Patient 1 can download their own screenshot
        p1_shot = client.get(f"/api/bug-reports/{p_bug['id']}/screenshot", headers=p1_hdr)
        assert p1_shot.status_code == 200
        assert p1_shot.content == png_bytes

        # 5. Admin filters bugs by category, role, status
        filtered = client.get(
            "/api/admin/bugs?status=submitted&category=appointment_booking&reporter_role=patient",
            headers=admin_hdr,
        ).json()
        assert len(filtered) == 1 and filtered[0]["id"] == p_bug["id"]

        # Admin downloads screenshot
        admin_shot = client.get(f"/api/bug-reports/{p_bug['id']}/screenshot", headers=admin_hdr)
        assert admin_shot.status_code == 200
        assert admin_shot.content == png_bytes

        # 6. Admin investigates -> resolves patient bug, puts doctor bug in_progress
        inv_resp = client.patch(
            f"/api/admin/bugs/{p_bug['id']}",
            headers=admin_hdr,
            json={
                "status": "under_review",
                "investigation_notes": "Reproduced on 360px viewport.",
            },
        )
        assert inv_resp.status_code == 200
        assert inv_resp.json()["status"] == "under_review"

        res_resp = client.patch(
            f"/api/admin/bugs/{p_bug['id']}",
            headers=admin_hdr,
            json={
                "status": "resolved",
                "resolution_details": "Centered dot flex alignment in GlassCalendar.",
            },
        )
        assert res_resp.status_code == 200
        res_data = res_resp.json()
        assert res_data["status"] == "resolved"
        assert res_data["resolved_at"] is not None
        assert res_data["assigned_admin_name"] == "ClinicCare Administrator"

        assert (
            client.patch(
                f"/api/admin/bugs/{d_bug['id']}",
                headers=admin_hdr,
                json={"status": "in_progress", "investigation_notes": "Profiling upload latency."},
            ).status_code
            == 200
        )

        # Patient sees updated status, investigation notes, and resolution details in /me
        p1_reports = client.get("/api/bug-reports/me", headers=p1_hdr).json()
        assert len(p1_reports) == 1
        assert p1_reports[0]["status"] == "resolved"
        assert "Reproduced on 360px" in p1_reports[0]["investigation_notes"]
        assert "Centered dot" in p1_reports[0]["resolution_details"]

    def test_dashboard_stats_activity_logs_and_admin_profile(self, client):
        admin_hdr = {"Authorization": f"Bearer {TestAdminPortalSuite.admin_token}"}

        stats = client.get("/api/admin/dashboard/stats", headers=admin_hdr).json()
        assert stats["pending_doctors_count"] == 0
        assert stats["new_enquiries_count"] == 0
        assert stats["unresolved_bugs_count"] == 1  # doctor bug in_progress
        assert stats["under_investigation_bugs_count"] == 1
        assert stats["resolved_issues_count"] == 1
        assert len(stats["recently_resolved_bugs"]) == 1

        # Activity logs captured approvals, rejections, enquiries, bug updates & resolutions
        logs = client.get("/api/admin/activity-logs", headers=admin_hdr).json()
        actions = {log["action"] for log in logs}
        assert {
            "doctor_approved",
            "doctor_rejected",
            "enquiry_updated",
            "bug_status_updated",
            "bug_resolved",
        }.issubset(actions)

        # Admin profile read & update
        prof = client.get("/api/admin/profile", headers=admin_hdr)
        assert prof.status_code == 200
        upd_prof = client.put(
            "/api/admin/profile",
            headers=admin_hdr,
            json={"full_name": "Chief Clinic Admin", "phone": "+91 9876500000"},
        )
        assert upd_prof.status_code == 200
        assert upd_prof.json()["full_name"] == "Chief Clinic Admin"

        # Change password: wrong current -> 400, valid -> 204 & login with new password
        assert (
            client.patch(
                "/api/admin/profile/password",
                headers=admin_hdr,
                json={"current_password": "WrongPassword!", "new_password": "NewAdminPassword9!"},
            ).status_code
            == 400
        )
        assert (
            client.patch(
                "/api/admin/profile/password",
                headers=admin_hdr,
                json={
                    "current_password": "Admin@ClinicCare123",
                    "new_password": "NewAdminPassword9!",
                },
            ).status_code
            == 204
        )
        new_login = client.post(
            "/api/auth/login/admin",
            json={"email": "admin@cliniccare.com", "password": "NewAdminPassword9!"},
        )
        assert new_login.status_code == 200

        # Cleanup uploaded screenshot from disk
        if TestAdminPortalSuite.screenshot_disk_file and os.path.exists(
            TestAdminPortalSuite.screenshot_disk_file
        ):
            os.remove(TestAdminPortalSuite.screenshot_disk_file)
