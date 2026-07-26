import os
import uuid
from fastapi import UploadFile
from app.schemas.resume import ResumeUploadResponse
from app.utils.file_validator import validate_file

UPLOAD_DIR = "app/uploads"


async def save_resume(file: UploadFile) -> ResumeUploadResponse:
    content = await file.read()

    validate_file(file, len(content))

    os.makedirs(UPLOAD_DIR, exist_ok=True)

    unique_filename = f"{uuid.uuid4()}-{file.filename}"

    file_path = os.path.join(
    UPLOAD_DIR,
    unique_filename
)

    with open(file_path, "wb") as f:
        f.write(content)

    return ResumeUploadResponse(
    original_filename=file.filename,
    stored_filename=unique_filename,
    content_type=file.content_type,
    size=len(content),
    status="uploaded",
)