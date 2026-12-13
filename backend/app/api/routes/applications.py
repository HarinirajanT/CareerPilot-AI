from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import current_user
from app.database.database import get_db
from app.database.models import Application, ApplicationDetail, User
from app.schemas.application import (
    AnalyzeRequest,
    ApplicationCreate,
    ApplicationResponse,
    ApplicationUpdate,
    FetchRequest,
)
from app.services.job_fetch import FetchError, read_job
from app.services.job_import import import_jobs
from app.services.resume_service import get_owned_resume
from app.services.usage_service import use_ai_quota

router = APIRouter(prefix="/applications", tags=["Application Tracker"])

LIMIT = 500


def mine(db: Session, user: User):
    return db.query(Application).filter(Application.user_id == user.id)


def owned(application_id: str, user: User, db: Session) -> Application:
    application = mine(db, user).filter(Application.id == application_id).first()
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found.")
    return application


@router.get("", response_model=list[ApplicationResponse])
def list_applications(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return mine(db, user).order_by(Application.created_at.desc()).all()


@router.post("/fetch")
def fetch_job(body: FetchRequest, user: User = Depends(current_user)):
    try:
        return read_job(body.url.strip())
    except FetchError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/analyze")
def analyze(body: AnalyzeRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    skills = None
    if body.resume_id:
        skills = get_owned_resume(body.resume_id, user, db).data.get("skills", [])
    use_ai_quota(db, user.id)
    return {"jobs": import_jobs(body.text, skills)}


@router.post("", response_model=ApplicationResponse, status_code=201)
def add_application(body: ApplicationCreate, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if body.match_id:
        existing = mine(db, user).filter(Application.match_id == body.match_id).first()
        if existing:
            return existing
    if mine(db, user).count() >= LIMIT:
        raise HTTPException(status_code=400, detail="Tracker is full. Delete some old jobs first.")
    application = Application(user_id=user.id, **body.model_dump(exclude={"details"}))
    if body.details:
        application.extra = ApplicationDetail(data=body.details.model_dump(exclude_unset=True))
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.patch("/{application_id}", response_model=ApplicationResponse)
def update_application(
    application_id: str,
    body: ApplicationUpdate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    application = owned(application_id, user, db)
    for field, value in body.model_dump(exclude_unset=True, exclude_none=True, exclude={"details"}).items():
        setattr(application, field, value)
    if body.details:
        if application.extra is None:
            application.extra = ApplicationDetail(data={})
        # Assign a new dict so SQLAlchemy notices the change.
        application.extra.data = {**(application.extra.data or {}), **body.details.model_dump(exclude_unset=True)}
    db.commit()
    db.refresh(application)
    return application


@router.delete("/{application_id}", status_code=204)
def delete_application(application_id: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(owned(application_id, user, db))
    db.commit()
