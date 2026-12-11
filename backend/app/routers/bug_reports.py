"""
Bug report endpoints for authenticated Patients and Doctors (plus authorized screenshot access).
"""

import mimetypes
import os
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.auth.permissions import require_patient_or_doctor
from app.database.database import get_db
from app.models.bug_report import BugCategory
from app.models.user import User
from app.schemas.bug_report import BugReportOut
from app.services import bug_report_service
from app.utils.file_upload import UPLOAD_DIR, save_bug_screenshot

router = APIRouter(prefix="/bug-reports", tags=["bug-reports"])


@router.post("", response_model=BugReportOut, status_code=status.HTTP_201_CREATED)
async def submit_bug_report(
    title: str = Form(...),
    category: BugCategory = Form(...),
    description: str = Form(...),
    screenshot: UploadFile | None = File(default=None),
    current_user: User = Depends(require_patient_or_doctor),
    db: Session = Depends(get_db),
):
    screenshot_url = None
    screenshot_filename = None
    if screenshot is not None and screenshot.filename:
        screenshot_url, screenshot_filename = await save_bug_screenshot(screenshot)

    return bug_report_service.create_bug_report(
        db,
        reporter=current_user,
        title=title,
        category=category,
        description=description,
        screenshot_url=screenshot_url,
        screenshot_filename=screenshot_filename,
    )


@router.get("/me", response_model=list[BugReportOut])
def list_my_bug_reports(
    current_user: User = Depends(require_patient_or_doctor),
    db: Session = Depends(get_db),
):
    return bug_report_service.list_for_reporter(db, current_user.id)


@router.get("/{bug_id}", response_model=BugReportOut)
def get_bug_report(
    bug_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = bug_report_service.get_authorized_report(db, bug_id, current_user)
    return bug_report_service.to_out_dict(db, report)


@router.get("/{bug_id}/screenshot")
def get_bug_screenshot(
    bug_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = bug_report_service.get_authorized_report(db, bug_id, current_user)
    if not report.screenshot_url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No screenshot attached to this bug report.",
        )

    filename = os.path.basename(report.screenshot_url)
    disk_path = os.path.join(UPLOAD_DIR, "bug_screenshots", filename)
    if not os.path.exists(disk_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Screenshot file not found on server.",
        )

    media_type = (
        mimetypes.guess_type(report.screenshot_filename or filename)[0] or "image/png"
    )
    return FileResponse(
        path=disk_path,
        media_type=media_type,
        filename=report.screenshot_filename or filename,
        content_disposition_type="inline",
    )
