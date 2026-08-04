from pydantic import BaseModel


class ResumeUploadResponse(BaseModel):
    original_filename: str
    stored_filename: str
    content_type: str
    size: int
    status: str

    page_count: int
    word_count: int
    character_count: int

    preview: str