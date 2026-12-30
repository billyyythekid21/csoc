import uuid
from datetime import datetime

from sqlalchemy import Column, String, DateTime, Index
from sqlalchemy.dialects.postgresql import UUID

from app.db.session import Base


class LoginAttempt(Base):
    """One row per *failed* login, used to rate-limit POST /login.

    Kept in Postgres rather than in memory because Vercel runs several copies
    of the API that don't share memory.
    """

    __tablename__ = "login_attempts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, nullable=False)  # normalised (lowercase)
    ip = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index("ix_login_attempts_email_ip_created", "email", "ip", "created_at"),
        Index("ix_login_attempts_ip_created", "ip", "created_at"),
    )
