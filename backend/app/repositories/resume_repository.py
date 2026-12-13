from sqlalchemy.orm import Session

from app.database.models import Match, Resume


class ResumeRepository:
    """Every query is filtered by owner, so users cannot read each other's data."""

    @staticmethod
    def create(db: Session, **fields) -> Resume:
        resume = Resume(**fields)
        db.add(resume)
        db.commit()
        db.refresh(resume)
        return resume

    @staticmethod
    def get(db: Session, resume_id: str, user_id: str) -> Resume | None:
        return db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == user_id).first()

    @staticmethod
    def list(db: Session, user_id: str) -> list[Resume]:
        return db.query(Resume).filter(Resume.user_id == user_id).order_by(Resume.created_at.desc()).all()

    @staticmethod
    def delete(db: Session, resume: Resume) -> None:
        db.query(Match).filter(Match.resume_id == resume.id).delete()
        db.delete(resume)
        db.commit()
