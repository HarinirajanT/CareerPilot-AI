from fastapi import APIRouter

from app.analyzers.job_matcher import match_skills
from app.ai.job_analyzer import analyze_job_description

from app.schemas.matching import (
    JobMatchRequest,
    JobMatchResponse,
    JobDescriptionRequest,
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


@router.post("/analyze")
async def analyze_and_match_job(
    request: JobDescriptionRequest,
):
    job_analysis = analyze_job_description(
        request.job_description
    )

    return job_analysis