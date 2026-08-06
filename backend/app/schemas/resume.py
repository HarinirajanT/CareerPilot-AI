from typing import Any

from pydantic import BaseModel


class ResumeUploadResponse(BaseModel):
    original_filename: str
    stored_filename: str
    content_type: str
    size: int
    status: str

    analysis: dict[str, Any]