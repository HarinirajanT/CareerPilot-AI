from typing import Literal

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import current_user
from app.database.database import get_db
from app.database.models import User
from app.repositories.match_repository import MatchRepository
from app.schemas.matching import MatchRequest, MatchResponse
from app.services.match_service import create_match, generate_document
from app.services.tailor_service import suggest_bullets

router = APIRouter(prefix="/match", tags=["Job Matching"])


@router.post("", response_model=MatchResponse, status_code=201)
def match_resume(body: MatchRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return create_match(body.resume_id, body.job_description, user, db)


@router.get("", response_model=list[MatchResponse])
def history(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return MatchRepository.list(db, user.id)


@router.post("/{match_id}/bullets", response_model=MatchResponse)
def bullets(match_id: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return suggest_bullets(match_id, user, db)


@router.post("/{match_id}/generate/{kind}", response_model=MatchResponse)
def generate(
    match_id: str,
    kind: Literal["cover_letter", "tailoring", "interview"],
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    return generate_document(match_id, kind, user, db)
