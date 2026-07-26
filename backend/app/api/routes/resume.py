from fastapi import APIRouter, File, UploadFile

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
    file: UploadFile = File(...)
):
    return await save_resume(file)