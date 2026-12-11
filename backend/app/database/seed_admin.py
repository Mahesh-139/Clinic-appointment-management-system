"""
Idempotent initial Admin account seed.
Run directly via:
    python -m app.database.seed_admin
"""

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth.password import hash_password
from app.database.database import SessionLocal
from app.models.user import User, UserRole
from app.utils.config import get_settings


def ensure_initial_admin(db: Session | None = None) -> User | None:
    """Create the initial Admin user if no Admin account exists yet."""
    own_session = db is None
    session = db or SessionLocal()
    try:
        existing_admin = session.query(User).filter(User.role == UserRole.ADMIN).first()
        if existing_admin:
            return existing_admin

        settings = get_settings()
        email_clean = settings.initial_admin_email.strip().lower()
        collision = session.query(User).filter(func.lower(User.email) == email_clean).first()
        if collision:
            return None

        admin_user = User(
            full_name=settings.initial_admin_name.strip() or "ClinicCare Administrator",
            email=email_clean,
            hashed_password=hash_password(settings.initial_admin_password),
            role=UserRole.ADMIN,
            is_active=True,
        )
        session.add(admin_user)
        session.commit()
        session.refresh(admin_user)
        return admin_user
    finally:
        if own_session:
            session.close()


if __name__ == "__main__":
    admin = ensure_initial_admin()
    if admin:
        print(f"Initial admin ready: {admin.email} (id={admin.id})")
    else:
        print("Skipped admin seed due to existing user email conflict.")
