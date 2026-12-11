"""
Admin domain logic: dashboard metrics, doctor registration approvals/rejections,
admin profile/password management, and the administrative audit trail.
"""

import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.password import hash_password, verify_password
from app.models.admin_activity_log import AdminActivityLog
from app.models.bug_report import BugReport, BugStatus
from app.models.doctor import Doctor, DoctorApprovalStatus
from app.models.enquiry import Enquiry, EnquiryStatus
from app.models.user import User
from app.schemas.admin import AdminPasswordChange, AdminProfileUpdate


def record_activity(
    db: Session,
    *,
    admin_id: uuid.UUID,
    action: str,
    entity_type: str,
    related_record_id: uuid.UUID | None,
    description: str,
    commit: bool = False,
) -> AdminActivityLog:
    entry = AdminActivityLog(
        admin_id=admin_id,
        action=action,
        entity_type=entity_type,
        related_record_id=related_record_id,
        description=description[:500],
    )
    db.add(entry)
    if commit:
        db.commit()
        db.refresh(entry)
    else:
        db.flush()
    return entry


def _doctor_to_admin_dict(db: Session, doctor: Doctor, user: User) -> dict:
    reviewer_name = None
    if doctor.reviewed_by:
        reviewer = db.get(User, doctor.reviewed_by)
        reviewer_name = reviewer.full_name if reviewer else None

    return {
        "id": doctor.id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "specialization": doctor.specialization,
        "qualification": doctor.qualification,
        "experience_years": doctor.experience_years,
        "consultation_info": doctor.consultation_info,
        "photo_url": doctor.photo_url,
        "approval_status": doctor.approval_status,
        "reviewed_at": doctor.reviewed_at,
        "reviewed_by": doctor.reviewed_by,
        "reviewer_name": reviewer_name,
        "rejection_reason": doctor.rejection_reason,
        "created_at": user.created_at,
    }


def list_doctors_for_admin(db: Session, approval_status: DoctorApprovalStatus | None = None) -> list[dict]:
    stmt = (
        select(Doctor, User)
        .join(User, User.id == Doctor.id)
        .order_by(User.created_at.desc())
    )
    if approval_status is not None:
        stmt = stmt.where(Doctor.approval_status == approval_status)
    rows = db.execute(stmt).all()
    return [_doctor_to_admin_dict(db, doc, usr) for doc, usr in rows]


def approve_doctor(db: Session, admin_user: User, doctor_id: uuid.UUID) -> dict:
    if admin_user.id == doctor_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Users cannot approve their own doctor account.",
        )

    doctor = db.get(Doctor, doctor_id)
    if doctor is None or doctor.user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found.")

    doctor.approval_status = DoctorApprovalStatus.APPROVED
    doctor.reviewed_at = datetime.now(timezone.utc)
    doctor.reviewed_by = admin_user.id
    doctor.rejection_reason = None

    record_activity(
        db,
        admin_id=admin_user.id,
        action="doctor_approved",
        entity_type="doctor",
        related_record_id=doctor.id,
        description=f"Approved doctor registration for {doctor.user.full_name} ({doctor.user.email}).",
        commit=False,
    )
    db.commit()
    db.refresh(doctor)
    return _doctor_to_admin_dict(db, doctor, doctor.user)


def reject_doctor(
    db: Session, admin_user: User, doctor_id: uuid.UUID, rejection_reason: str
) -> dict:
    if admin_user.id == doctor_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Users cannot review their own doctor account.",
        )

    doctor = db.get(Doctor, doctor_id)
    if doctor is None or doctor.user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found.")

    doctor.approval_status = DoctorApprovalStatus.REJECTED
    doctor.reviewed_at = datetime.now(timezone.utc)
    doctor.reviewed_by = admin_user.id
    doctor.rejection_reason = rejection_reason.strip()

    record_activity(
        db,
        admin_id=admin_user.id,
        action="doctor_rejected",
        entity_type="doctor",
        related_record_id=doctor.id,
        description=(
            f"Rejected doctor registration for {doctor.user.full_name} "
            f"({doctor.user.email}). Reason: {doctor.rejection_reason}"
        ),
        commit=False,
    )
    db.commit()
    db.refresh(doctor)
    return _doctor_to_admin_dict(db, doctor, doctor.user)


def get_dashboard_stats(db: Session) -> dict:
    from app.services import bug_report_service

    pending_doctors_count = (
        db.query(Doctor)
        .filter(Doctor.approval_status == DoctorApprovalStatus.PENDING)
        .count()
    )
    new_enquiries_count = (
        db.query(Enquiry)
        .filter(Enquiry.status == EnquiryStatus.NEW)
        .count()
    )
    unresolved_bugs_count = (
        db.query(BugReport)
        .filter(
            BugReport.status.in_(
                [BugStatus.SUBMITTED, BugStatus.UNDER_REVIEW, BugStatus.IN_PROGRESS]
            )
        )
        .count()
    )
    under_investigation_bugs_count = (
        db.query(BugReport)
        .filter(BugReport.status.in_([BugStatus.UNDER_REVIEW, BugStatus.IN_PROGRESS]))
        .count()
    )
    resolved_issues_count = (
        db.query(BugReport)
        .filter(BugReport.status.in_([BugStatus.RESOLVED, BugStatus.CLOSED]))
        .count()
    )

    recent_resolved_rows = (
        db.query(BugReport)
        .filter(BugReport.status.in_([BugStatus.RESOLVED, BugStatus.CLOSED]))
        .order_by(BugReport.resolved_at.desc(), BugReport.updated_at.desc())
        .limit(5)
        .all()
    )

    return {
        "pending_doctors_count": pending_doctors_count,
        "new_enquiries_count": new_enquiries_count,
        "unresolved_bugs_count": unresolved_bugs_count,
        "under_investigation_bugs_count": under_investigation_bugs_count,
        "resolved_issues_count": resolved_issues_count,
        "recently_resolved_bugs": [bug_report_service.to_out_dict(db, b) for b in recent_resolved_rows],
    }


def list_activity_logs(db: Session, limit: int = 100) -> list[dict]:
    logs = (
        db.query(AdminActivityLog)
        .order_by(AdminActivityLog.created_at.desc())
        .limit(min(max(limit, 1), 500))
        .all()
    )
    admin_ids = {log.admin_id for log in logs if log.admin_id is not None}
    name_map: dict[uuid.UUID, str] = {}
    if admin_ids:
        for uid, fname in db.query(User.id, User.full_name).filter(User.id.in_(admin_ids)).all():
            name_map[uid] = fname

    return [
        {
            "id": log.id,
            "admin_id": log.admin_id,
            "admin_name": name_map.get(log.admin_id) if log.admin_id else "System",
            "action": log.action,
            "entity_type": log.entity_type,
            "related_record_id": log.related_record_id,
            "description": log.description,
            "created_at": log.created_at,
        }
        for log in logs
    ]


def get_admin_profile(admin_user: User) -> dict:
    return {
        "id": admin_user.id,
        "full_name": admin_user.full_name,
        "email": admin_user.email,
        "phone": admin_user.phone,
        "role": admin_user.role,
        "created_at": admin_user.created_at,
    }


def update_admin_profile(db: Session, admin_user: User, payload: AdminProfileUpdate) -> dict:
    if payload.full_name is not None:
        admin_user.full_name = payload.full_name
    if payload.phone is not None:
        cleaned_phone = payload.phone.strip()
        admin_user.phone = cleaned_phone or None

    record_activity(
        db,
        admin_id=admin_user.id,
        action="admin_profile_updated",
        entity_type="admin_profile",
        related_record_id=admin_user.id,
        description=f"Updated administrator profile details for {admin_user.email}.",
        commit=False,
    )
    db.commit()
    db.refresh(admin_user)
    return get_admin_profile(admin_user)


def change_admin_password(db: Session, admin_user: User, payload: AdminPasswordChange) -> None:
    if not verify_password(payload.current_password, admin_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )

    admin_user.hashed_password = hash_password(payload.new_password)
    record_activity(
        db,
        admin_id=admin_user.id,
        action="admin_password_changed",
        entity_type="admin_profile",
        related_record_id=admin_user.id,
        description=f"Changed administrator password for {admin_user.email}.",
        commit=False,
    )
    db.commit()
