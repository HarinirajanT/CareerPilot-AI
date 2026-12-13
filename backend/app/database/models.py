import uuid
from datetime import datetime, timezone

from sqlalchemy import JSON, Column, Date, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database.database import Base


def new_id() -> str:
    return str(uuid.uuid4())


def now() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=new_id)
    email = Column(String, nullable=False, unique=True, index=True)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), default=now)


class Resume(Base):
    """Only the extracted text is kept. The uploaded PDF is never written to disk."""

    __tablename__ = "resumes"

    id = Column(String, primary_key=True, default=new_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    original_filename = Column(String, nullable=False)
    text = Column(Text, nullable=False)
    data = Column(JSON, nullable=False)
    analysis = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), default=now)


class Match(Base):
    __tablename__ = "matches"

    id = Column(String, primary_key=True, default=new_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    resume_id = Column(String, ForeignKey("resumes.id"), nullable=False, index=True)
    job_title = Column(String)
    job_description = Column(Text, nullable=False)
    result = Column(JSON, nullable=False)
    documents = Column(JSON, nullable=False, default=dict)
    created_at = Column(DateTime(timezone=True), default=now)


class Application(Base):
    """A job the user is tracking."""

    __tablename__ = "applications"

    id = Column(String, primary_key=True, default=new_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    company = Column(String, nullable=False, default="")
    role = Column(String, nullable=False)
    link = Column(String, nullable=False, default="")
    status = Column(String, nullable=False, default="saved")
    deadline = Column(String, nullable=False, default="")
    applied_on = Column(String, nullable=False, default="")
    notes = Column(Text, nullable=False, default="")
    fit = Column(Integer)
    match_id = Column(String)
    created_at = Column(DateTime(timezone=True), default=now)

    # Kept in its own table so existing databases need no migration.
    extra = relationship("ApplicationDetail", uselist=False, cascade="all, delete-orphan", lazy="selectin")

    @property
    def details(self) -> dict:
        return self.extra.data if self.extra else {}


class ApplicationDetail(Base):
    __tablename__ = "application_details"

    application_id = Column(String, ForeignKey("applications.id"), primary_key=True)
    data = Column(JSON, nullable=False, default=dict)


class AiUsage(Base):
    __tablename__ = "ai_usage"
    __table_args__ = (UniqueConstraint("user_id", "day"),)

    id = Column(Integer, primary_key=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    day = Column(Date, nullable=False)
    count = Column(Integer, nullable=False, default=0)
