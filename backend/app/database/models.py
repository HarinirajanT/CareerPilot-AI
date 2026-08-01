import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String

from app.database.database import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    original_filename = Column(String, nullable=False)
    stored_filename = Column(String, nullable=False)
    content_type = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    status = Column(String, default="uploaded")
    upload_time = Column(DateTime, default=datetime.utcnow)