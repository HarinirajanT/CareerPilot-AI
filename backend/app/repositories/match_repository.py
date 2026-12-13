from sqlalchemy.orm import Session

from app.database.models import Match


class MatchRepository:

    @staticmethod
    def create(db: Session, **fields) -> Match:
        match = Match(**fields)
        db.add(match)
        db.commit()
        db.refresh(match)
        return match

    @staticmethod
    def get(db: Session, match_id: str, user_id: str) -> Match | None:
        return db.query(Match).filter(Match.id == match_id, Match.user_id == user_id).first()

    @staticmethod
    def list(db: Session, user_id: str) -> list[Match]:
        return (
            db.query(Match)
            .filter(Match.user_id == user_id)
            .order_by(Match.created_at.desc())
            .limit(50)
            .all()
        )
