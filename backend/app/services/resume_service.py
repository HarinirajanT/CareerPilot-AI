import os
import uuid

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.analyzers.resume_analyzer import analyze_resume
from app.parsers.resume_parser import extract_text_from_pdf
from app.repositories.resume_repository import ResumeRepository
from app.schemas.resume import ResumeUploadResponse
from app.utils.file_validator import validate_file

UPLOAD_DIR = "app/uploads"


async def save_resume(
    file: UploadFile,
    db: Session
) -> ResumeUploadResponse:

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

    # Save metadata
    resume = ResumeRepository.create_resume(
        db=db,
        original_filename=file.filename,
        stored_filename=unique_filename,
        content_type=file.content_type,
        file_size=len(content),
    )

    print("Saved Resume ID:", resume.id)

    # Parse Resume
    parsed_resume = extract_text_from_pdf(file_path)

    # Analyze Resume
    analysis = analyze_resume(
        text=parsed_resume["text"],
        page_count=parsed_resume["page_count"],
    )

    return ResumeUploadResponse(
        original_filename=file.filename,
        stored_filename=unique_filename,
        content_type=file.content_type,
        size=len(content),
        status="uploaded",
        analysis=analysis,
    )