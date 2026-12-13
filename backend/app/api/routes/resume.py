from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.security import current_user
from app.database.database import get_db
from app.database.models import User
from app.repositories.resume_repository import ResumeRepository
from app.schemas.resume import ResumeResponse
from app.services.resume_service import get_owned_resume, save_resume

router = APIRouter(prefix="/resume", tags=["Resume"])

# Plain "def" routes run in a thread pool, so slow AI calls do not block others.


@router.post("/upload", response_model=ResumeResponse, status_code=201)
def upload_resume(
    file: UploadFile = File(...),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    return save_resume(file, user, db)


@router.get("", response_model=list[ResumeResponse])
def list_resumes(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return ResumeRepository.list(db, user.id)


@router.delete("/{resume_id}", status_code=204)
def delete_resume(resume_id: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    ResumeRepository.delete(db, get_owned_resume(resume_id, user, db))
