"""
Router for file-based patient prescriptions.

Endpoints:
  GET  /prescription-files/patients?q=   — doctor searches for patients (by name/email)
  POST /prescription-files/patient/{patient_id}  — doctor uploads prescription file to patient
  GET  /prescription-files/my-files      — patient sees their own prescription files
  GET  /prescription-files/issued-by-me  — doctor sees all files they issued
"""

import os
import mimetypes
import uuid

from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile, File, Query, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.jwt_handler import decode_access_token
from app.auth.dependencies import oauth2_scheme
from app.auth.permissions import require_doctor, require_patient
from app.models.patient import Patient
from app.models.user import User
from app.models.prescription_file import PatientPrescriptionFile
from app.schemas.prescription_file import PrescriptionFileOut
from app.services import prescription_file_service
from app.utils.file_upload import save_prescription_file, UPLOAD_DIR

router = APIRouter(prefix="/prescription-files", tags=["prescription-files"])


@router.get("/patients", response_model=list[dict])
def search_patients_for_prescription(
    q: str = "",
    db: Session = Depends(get_db),
    current_user=Depends(require_doctor),
):
    """Doctor searches for registered patients by name or email."""
    if len(q.strip()) < 2:
        return []
    return prescription_file_service.search_patients(db, q)


@router.post("/patient/{patient_id}", response_model=PrescriptionFileOut, status_code=status.HTTP_201_CREATED)
async def upload_prescription_to_patient(
    patient_id: uuid.UUID,
    file: UploadFile = File(...),
    notes: str | None = Form(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(require_doctor),
):
    """Doctor uploads a prescription file (PDF/image) directly to a patient."""
    # Verify patient exists
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found.",
        )

    file_url, original_filename = await save_prescription_file(file)

    result = prescription_file_service.upload_prescription(
        db,
        doctor_id=current_user.id,
        patient_id=patient_id,
        file_url=file_url,
        original_filename=original_filename,
        notes=notes,
        commit=False,
    )

    from app.services import notification_service
    notification_service.notify_prescription_added(
        db,
        patient_id=patient_id,
        doctor_name=current_user.full_name,
        filename=original_filename,
        commit=False,
    )
    db.commit()

    return result


@router.get("/my-files", response_model=list[PrescriptionFileOut])
def get_my_prescription_files(
    db: Session = Depends(get_db),
    current_user=Depends(require_patient),
):
    """Patient retrieves all prescription files issued to them."""
    return prescription_file_service.get_patient_prescriptions(db, current_user.id)


@router.get("/issued-by-me", response_model=list[PrescriptionFileOut])
def get_issued_by_me(
    db: Session = Depends(get_db),
    current_user=Depends(require_doctor),
):
    """Doctor retrieves all prescription files they have issued."""
    return prescription_file_service.get_doctor_issued(db, current_user.id)


@router.get("/{file_id}/download")
def download_prescription_file(
    file_id: uuid.UUID,
    token: str | None = Query(default=None),
    header_token: str | None = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    """
    Securely download or view an issued prescription file.
    Access is restricted exclusively to the patient who received it or the doctor who issued it.
    Supports Authorization header or query param token (for direct browser tab viewing).
    """
    active_token = header_token or token
    if not active_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required to access prescription files.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(active_token)
    if not payload or "sub" not in payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        )

    try:
        user_id = uuid.UUID(payload["sub"])
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid user identifier.")

    user = db.get(User, user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account is inactive or not found.")

    rx = db.get(PatientPrescriptionFile, file_id)
    if not rx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prescription file record not found.")

    # Authorization check: only patient or doctor can access
    if rx.patient_id != user.id and rx.doctor_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view or download this prescription file.",
        )

    # Locate file on disk
    filename = os.path.basename(rx.file_url)
    disk_path = os.path.join(UPLOAD_DIR, "prescriptions", filename)
    if not os.path.exists(disk_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found on server disk.")

    media_type = mimetypes.guess_type(rx.original_filename)[0] or "application/octet-stream"
    return FileResponse(
        path=disk_path,
        media_type=media_type,
        filename=rx.original_filename,
        content_disposition_type="inline",
    )
