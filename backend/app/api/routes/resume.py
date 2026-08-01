from fastapi import APIRouter, File, UploadFile
from fastapi import Depends
from sqlalchemy.orm import Session
from app.database.dependencies import get_db
from app.repositories.resume_repository import ResumeRepository
from app.schemas.resume import ResumeUploadResponse
from app.services.resume_service import save_resume

router = APIRouter(
    prefix="/resume",
    tags=["Resume"]
)

@router.post(
    "/upload",
    response_model=ResumeUploadResponse
)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    return await save_resume(file, db)