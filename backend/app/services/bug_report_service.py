"""
Bug reporting logic for Patients, Doctors, and Admin investigation/resolution.
"""

import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.bug_report import BugCategory, BugReport, BugStatus
from app.models.user import User, UserRole
from app.schemas.bug_report import BugReportAdminUpdate
from app.services import admin_service


def to_out_dict(db: Session, report: BugReport) -> dict:
    reporter = db.get(User, report.reporter_id)
    assigned_admin = db.get(User, report.assigned_admin_id) if report.assigned_admin_id else None

    return {
        "id": report.id,
        "reporter_id": report.reporter_id,
        "reporter_name": reporter.full_name if reporter else "Unknown",
        "reporter_email": reporter.email if reporter else None,
        "reporter_role": report.reporter_role,
        "title": report.title,
        "category": report.category,
        "description": report.description,
        "screenshot_url": report.screenshot_url,
        "screenshot_filename": report.screenshot_filename,
        "has_screenshot": bool(report.screenshot_url),
        "status": report.status,
        "investigation_notes": report.investigation_notes,
        "resolution_details": report.resolution_details,
        "assigned_admin_id": report.assigned_admin_id,
        "assigned_admin_name": assigned_admin.full_name if assigned_admin else None,
        "resolved_at": report.resolved_at,
        "created_at": report.created_at,
        "updated_at": report.updated_at,
    }


def create_bug_report(
    db: Session,
    *,
    reporter: User,
    title: str,
    category: BugCategory,
    description: str,
    screenshot_url: str | None = None,
    screenshot_filename: str | None = None,
) -> dict:
    clean_title = title.strip()
    clean_desc = description.strip()
    if not clean_title or len(clean_title) > 200:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Issue title must be between 1 and 200 characters.",
        )
    if not clean_desc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Detailed description cannot be blank.",
        )

    report = BugReport(
        reporter_id=reporter.id,
        reporter_role=reporter.role,
        title=clean_title,
        category=category,
        description=clean_desc,
        screenshot_url=screenshot_url,
        screenshot_filename=screenshot_filename,
        status=BugStatus.SUBMITTED,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return to_out_dict(db, report)


def list_for_reporter(db: Session, reporter_id: uuid.UUID) -> list[dict]:
    rows = (
        db.query(BugReport)
        .filter(BugReport.reporter_id == reporter_id)
        .order_by(BugReport.created_at.desc())
        .all()
    )
    return [to_out_dict(db, row) for row in rows]


def get_authorized_report(db: Session, bug_id: uuid.UUID, caller: User) -> BugReport:
    report = db.get(BugReport, bug_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bug report not found.")
    if caller.role != UserRole.ADMIN and report.reporter_id != caller.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to access this bug report.",
        )
    return report


def list_for_admin(
    db: Session,
    *,
    status_filter: BugStatus | None = None,
    category_filter: BugCategory | None = None,
    reporter_role: UserRole | None = None,
) -> list[dict]:
    query = db.query(BugReport)
    if status_filter is not None:
        query = query.filter(BugReport.status == status_filter)
    if category_filter is not None:
        query = query.filter(BugReport.category == category_filter)
    if reporter_role is not None:
        query = query.filter(BugReport.reporter_role == reporter_role)
    rows = query.order_by(BugReport.created_at.desc()).all()
    return [to_out_dict(db, row) for row in rows]


def update_by_admin(
    db: Session, admin_user: User, bug_id: uuid.UUID, payload: BugReportAdminUpdate
) -> dict:
    report = db.get(BugReport, bug_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bug report not found.")

    previous_status = report.status
    action = "bug_status_updated"
    changes = []

    if payload.status is not None and payload.status != report.status:
        report.status = payload.status
        changes.append(f"status {previous_status.value} -> {payload.status.value}")
        if payload.status in (BugStatus.RESOLVED, BugStatus.CLOSED):
            report.resolved_at = datetime.now(timezone.utc)
            if payload.status == BugStatus.RESOLVED:
                action = "bug_resolved"
        elif payload.status in (BugStatus.SUBMITTED, BugStatus.UNDER_REVIEW, BugStatus.IN_PROGRESS):
            report.resolved_at = None

    if payload.investigation_notes is not None:
        cleaned_inv = payload.investigation_notes.strip()
        report.investigation_notes = cleaned_inv or None
        changes.append("updated investigation notes")

    if payload.resolution_details is not None:
        cleaned_res = payload.resolution_details.strip()
        report.resolution_details = cleaned_res or None
        changes.append("updated resolution details")

    report.assigned_admin_id = admin_user.id

    summary = ", ".join(changes) if changes else "reviewed bug report"
    admin_service.record_activity(
        db,
        admin_id=admin_user.id,
        action=action,
        entity_type="bug_report",
        related_record_id=report.id,
        description=f"Bug '{report.title}': {summary}.",
        commit=False,
    )
    db.commit()
    db.refresh(report)
    return to_out_dict(db, report)
