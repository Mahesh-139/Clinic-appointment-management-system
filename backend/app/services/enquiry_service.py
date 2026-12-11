"""
Contact enquiry persistence and Admin enquiry workflow management.
"""

import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.enquiry import Enquiry, EnquiryStatus
from app.models.user import User
from app.schemas.enquiry import EnquiryCreate, EnquiryUpdate
from app.services import admin_service


def _to_out_dict(db: Session, enquiry: Enquiry) -> dict:
    reviewer_name = None
    if enquiry.reviewed_by:
        reviewer = db.get(User, enquiry.reviewed_by)
        reviewer_name = reviewer.full_name if reviewer else None

    return {
        "id": enquiry.id,
        "sender_name": enquiry.sender_name,
        "sender_email": enquiry.sender_email,
        "subject": enquiry.subject,
        "message": enquiry.message,
        "status": enquiry.status,
        "admin_notes": enquiry.admin_notes,
        "reviewed_by": enquiry.reviewed_by,
        "reviewer_name": reviewer_name,
        "resolved_at": enquiry.resolved_at,
        "created_at": enquiry.created_at,
        "updated_at": enquiry.updated_at,
    }


def create_enquiry(db: Session, payload: EnquiryCreate) -> dict:
    enquiry = Enquiry(
        sender_name=payload.sender_name,
        sender_email=payload.sender_email.strip().lower(),
        subject=payload.subject,
        message=payload.message,
        status=EnquiryStatus.NEW,
    )
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return _to_out_dict(db, enquiry)


def list_enquiries(db: Session, status_filter: EnquiryStatus | None = None) -> list[dict]:
    query = db.query(Enquiry)
    if status_filter is not None:
        query = query.filter(Enquiry.status == status_filter)
    rows = query.order_by(Enquiry.created_at.desc()).all()
    return [_to_out_dict(db, row) for row in rows]


def update_enquiry(
    db: Session, admin_user: User, enquiry_id: uuid.UUID, payload: EnquiryUpdate
) -> dict:
    enquiry = db.get(Enquiry, enquiry_id)
    if enquiry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Enquiry not found.")

    previous_status = enquiry.status
    changes = []

    if payload.status is not None and payload.status != enquiry.status:
        enquiry.status = payload.status
        if payload.status == EnquiryStatus.RESOLVED:
            enquiry.resolved_at = datetime.now(timezone.utc)
        else:
            enquiry.resolved_at = None
        changes.append(f"status {previous_status.value} -> {payload.status.value}")

    if payload.admin_notes is not None:
        cleaned_notes = payload.admin_notes.strip()
        enquiry.admin_notes = cleaned_notes or None
        changes.append("updated internal notes")

    enquiry.reviewed_by = admin_user.id

    summary = ", ".join(changes) if changes else "reviewed enquiry"
    admin_service.record_activity(
        db,
        admin_id=admin_user.id,
        action="enquiry_updated",
        entity_type="enquiry",
        related_record_id=enquiry.id,
        description=f"Enquiry from {enquiry.sender_name} ({enquiry.sender_email}): {summary}.",
        commit=False,
    )
    db.commit()
    db.refresh(enquiry)
    return _to_out_dict(db, enquiry)
