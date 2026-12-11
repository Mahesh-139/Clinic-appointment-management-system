"""
Admin portal API endpoints. Every route here requires UserRole.ADMIN via require_admin.
"""

import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.auth.permissions import require_admin
from app.database.database import get_db
from app.models.bug_report import BugCategory, BugStatus
from app.models.doctor import DoctorApprovalStatus
from app.models.enquiry import EnquiryStatus
from app.models.user import User, UserRole
from app.schemas.admin import (
    AdminActivityLogOut,
    AdminDashboardStatsOut,
    AdminDoctorOut,
    AdminPasswordChange,
    AdminProfileOut,
    AdminProfileUpdate,
    DoctorRejectRequest,
)
from app.schemas.bug_report import BugReportAdminUpdate, BugReportOut
from app.schemas.enquiry import EnquiryOut, EnquiryUpdate
from app.services import admin_service, bug_report_service, enquiry_service

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(require_admin)],
)


@router.get("/dashboard/stats", response_model=AdminDashboardStatsOut)
def dashboard_stats(db: Session = Depends(get_db)):
    return admin_service.get_dashboard_stats(db)


@router.get("/doctors", response_model=list[AdminDoctorOut])
def list_doctor_registrations(
    status: DoctorApprovalStatus | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return admin_service.list_doctors_for_admin(db, status)


@router.patch("/doctors/{doctor_id}/approve", response_model=AdminDoctorOut)
def approve_doctor_registration(
    doctor_id: uuid.UUID,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return admin_service.approve_doctor(db, current_admin, doctor_id)


@router.patch("/doctors/{doctor_id}/reject", response_model=AdminDoctorOut)
def reject_doctor_registration(
    doctor_id: uuid.UUID,
    payload: DoctorRejectRequest,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return admin_service.reject_doctor(db, current_admin, doctor_id, payload.rejection_reason)


@router.get("/enquiries", response_model=list[EnquiryOut])
def list_enquiries(
    status: EnquiryStatus | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return enquiry_service.list_enquiries(db, status)


@router.patch("/enquiries/{enquiry_id}", response_model=EnquiryOut)
def update_enquiry(
    enquiry_id: uuid.UUID,
    payload: EnquiryUpdate,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return enquiry_service.update_enquiry(db, current_admin, enquiry_id, payload)


@router.get("/bugs", response_model=list[BugReportOut])
def list_bug_reports(
    status: BugStatus | None = Query(default=None),
    category: BugCategory | None = Query(default=None),
    reporter_role: UserRole | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return bug_report_service.list_for_admin(
        db,
        status_filter=status,
        category_filter=category,
        reporter_role=reporter_role,
    )


@router.get("/bugs/{bug_id}", response_model=BugReportOut)
def get_bug_report_detail(
    bug_id: uuid.UUID,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = bug_report_service.get_authorized_report(db, bug_id, current_admin)
    return bug_report_service.to_out_dict(db, report)


@router.patch("/bugs/{bug_id}", response_model=BugReportOut)
def update_bug_report(
    bug_id: uuid.UUID,
    payload: BugReportAdminUpdate,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return bug_report_service.update_by_admin(db, current_admin, bug_id, payload)


@router.get("/activity-logs", response_model=list[AdminActivityLogOut])
def get_activity_logs(
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    return admin_service.list_activity_logs(db, limit=limit)


@router.get("/profile", response_model=AdminProfileOut)
def read_admin_profile(current_admin: User = Depends(require_admin)):
    return admin_service.get_admin_profile(current_admin)


@router.put("/profile", response_model=AdminProfileOut)
def update_admin_profile(
    payload: AdminProfileUpdate,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return admin_service.update_admin_profile(db, current_admin, payload)


@router.patch("/profile/password", status_code=status.HTTP_204_NO_CONTENT)
def change_admin_password(
    payload: AdminPasswordChange,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    admin_service.change_admin_password(db, current_admin, payload)
    return None
