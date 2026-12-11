"""
Public Contact page enquiry submission endpoint.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.enquiry import EnquiryCreate, EnquiryOut
from app.services import enquiry_service

router = APIRouter(prefix="/enquiries", tags=["enquiries"])


@router.post("", response_model=EnquiryOut, status_code=status.HTTP_201_CREATED)
def submit_enquiry(payload: EnquiryCreate, db: Session = Depends(get_db)):
    return enquiry_service.create_enquiry(db, payload)
