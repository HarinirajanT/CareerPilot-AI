import json

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.ai.job_analyzer import analyze_job_description
from app.ai.llm_client import generate_response
from app.ai.prompts import DOCUMENT_PROMPTS
from app.analyzers.ats import ats_score
from app.analyzers.job_matcher import match_skills
from app.database.models import Match, User
from app.repositories.match_repository import MatchRepository
from app.services.resume_service import get_owned_resume
from app.services.usage_service import use_ai_quota


def create_match(resume_id: str, job_description: str, user: User, db: Session) -> Match:
    resume = get_owned_resume(resume_id, user, db)

    use_ai_quota(db, user.id)
    job = analyze_job_description(job_description)

    skills = resume.data.get("skills", [])
    required = match_skills(skills, job["required_skills"])
    preferred = match_skills(skills, job["preferred_skills"])
    health = resume.analysis["resume_health"]["score"]

    result = {
        "match_percentage": required["match_percentage"],
        "ats_score": ats_score(
            required["match_percentage"] if job["required_skills"] else None,
            preferred["match_percentage"] if job["preferred_skills"] else None,
            health,
        ),
        "matching_skills": required["matching_skills"],
        "missing_skills": required["missing_skills"],
        "matching_preferred": preferred["matching_skills"],
        "missing_preferred": preferred["missing_skills"],
    }

    return MatchRepository.create(
        db,
        user_id=user.id,
        resume_id=resume.id,
        job_title=job["job_title"],
        job_description=job_description,
        result=result,
        documents={},
    )


def get_owned_match(match_id: str, user: User, db: Session) -> Match:
    match = MatchRepository.get(db, match_id, user.id)
    if match is None:
        raise HTTPException(status_code=404, detail="Match not found.")
    return match


def generate_document(match_id: str, kind: str, user: User, db: Session) -> Match:
    match = get_owned_match(match_id, user, db)
    resume = get_owned_resume(match.resume_id, user, db)

    use_ai_quota(db, user.id)
    text = generate_response(
        DOCUMENT_PROMPTS[kind].format(
            resume=json.dumps(resume.data),
            job_description=match.job_description,
        )
    )

    # Assign a new dict so SQLAlchemy notices the change.
    match.documents = {**match.documents, kind: text}
    db.commit()
    db.refresh(match)
    return match
