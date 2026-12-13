from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.settings import settings
from app.database.models import AiUsage


def use_ai_quota(db: Session, user_id: str) -> None:
    """Count one AI action. Protects the shared API key from heavy use."""
    today = datetime.now(timezone.utc).date()
    row = db.query(AiUsage).filter(AiUsage.user_id == user_id, AiUsage.day == today).first()
    if row is None:
        row = AiUsage(user_id=user_id, day=today, count=0)
        db.add(row)
    if row.count >= settings.DAILY_AI_LIMIT:
        raise HTTPException(status_code=429, detail="Daily AI limit reached. Try again tomorrow.")
    row.count += 1
    db.commit()
