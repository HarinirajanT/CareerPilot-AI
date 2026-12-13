from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.ai.resume_extractor import extract_resume_information
from app.analyzers.resume_analyzer import analyze_resume
from app.core.settings import settings
from app.database.models import Resume, User
from app.parsers.resume_parser import extract_text_from_pdf
from app.repositories.resume_repository import ResumeRepository
from app.services.usage_service import use_ai_quota
from app.utils.file_validator import validate_file


def save_resume(file: UploadFile, user: User, db: Session) -> Resume:
    content = file.file.read(settings.MAX_FILE_SIZE + 1)
    validate_file(file.filename or "", content)
    parsed = extract_text_from_pdf(content)

    use_ai_quota(db, user.id)
    data = extract_resume_information(parsed["text"])

    return ResumeRepository.create(
        db,
        user_id=user.id,
        original_filename=(file.filename or "resume.pdf")[:200],
        text=parsed["text"],
        data=data,
        analysis=analyze_resume(parsed["text"], parsed["page_count"]),
    )


def get_owned_resume(resume_id: str, user: User, db: Session) -> Resume:
    resume = ResumeRepository.get(db, resume_id, user.id)
    if resume is None:
        raise HTTPException(status_code=404, detail="Resume not found.")
    return resume
