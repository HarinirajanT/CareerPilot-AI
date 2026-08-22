from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.job_analyzer import analyze_job_description
from app.ai.resume_extractor import extract_resume_information
from app.analyzers.job_matcher import match_skills
from app.database.dependencies import get_db
from app.parsers.resume_parser import extract_text_from_pdf
from app.repositories.resume_repository import ResumeRepository
from app.schemas.matching import (
    JobDescriptionRequest,
    JobMatchRequest,
    JobMatchResponse,
    ResumeJobMatchRequest,
)


UPLOAD_DIR = "app/uploads"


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


@router.post("/resume")
async def match_resume_with_job_description(
    request: ResumeJobMatchRequest,
    db: Session = Depends(get_db),
):
    # 1. Find the resume in the database
    resume = ResumeRepository.get_resume_by_id(
        db=db,
        resume_id=request.resume_id,
    )

    if resume is None:
        raise HTTPException(
            status_code=404,
            detail="Resume not found.",
        )

    # 2. Build the path to the stored PDF
    file_path = f"{UPLOAD_DIR}/{resume.stored_filename}"

    # 3. Extract text from the PDF
    parsed_resume = extract_text_from_pdf(
        file_path
    )

    resume_text = parsed_resume["text"]

    # 4. Analyze the resume using the LLM
    resume_analysis = extract_resume_information(
        resume_text
    )

    # 5. Analyze the job description using the LLM
    job_analysis = analyze_job_description(
        request.job_description
    )

    # 6. Get skills from both analyses
    resume_skills = resume_analysis.get(
        "skills",
        [],
    )

    required_skills = job_analysis.get(
        "required_skills",
        [],
    )

    # 7. Match resume skills against required JD skills
    match_result = match_skills(
        resume_skills=resume_skills,
        required_skills=required_skills,
    )

    # 8. Return the complete matching result
    return {
        "resume_id": resume.id,
        "job_title": job_analysis.get("job_title"),
        "resume_skills": resume_skills,
        "required_skills": required_skills,
        "matching_skills": match_result["matching_skills"],
        "missing_skills": match_result["missing_skills"],
        "match_percentage": match_result["match_percentage"],
    }