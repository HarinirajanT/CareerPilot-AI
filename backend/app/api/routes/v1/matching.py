from fastapi import APIRouter

from app.analyzers.job_matcher import match_skills
from app.schemas.matching import (
    JobMatchRequest,
    JobMatchResponse,
)


router = APIRouter(
    prefix="/match",
    tags=["Job Matching"],
)


@router.post(
    "/skills",
    response_model=JobMatchResponse,
)
async def match_resume_with_job(
    request: JobMatchRequest,
):
    result = match_skills(
        resume_skills=request.resume_skills,
        required_skills=request.required_skills,
    )

    return result