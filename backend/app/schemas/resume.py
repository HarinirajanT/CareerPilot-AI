from typing import Any

from pydantic import BaseModel


class ResumeUploadResponse(BaseModel):
    resume_id: str

    original_filename: str
    stored_filename: str
    content_type: str
    size: int
    status: str

    page_count: int
    word_count: int
    character_count: int

    preview: str

    ai_resume: dict[str, Any] | None = None