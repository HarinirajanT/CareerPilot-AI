import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import create_token, current_user, hash_password, verify_password
from app.core.settings import settings
from app.database.database import get_db
from app.database.models import User
from app.schemas.auth import Credentials, Registration, TokenResponse

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(body: Registration, db: Session = Depends(get_db)):
    if settings.SIGNUP_CODE and not secrets.compare_digest(
        body.signup_code.encode(), settings.SIGNUP_CODE.encode()
    ):
        raise HTTPException(status_code=403, detail="Wrong invite code.")

    user = User(email=body.email, password_hash=hash_password(body.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="That email is already registered.")

    return TokenResponse(token=create_token(user.id), email=user.email)


@router.post("/login", response_model=TokenResponse)
def login(body: Credentials, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Wrong email or password.")
    return TokenResponse(token=create_token(user.id), email=user.email)


@router.get("/me")
def me(user: User = Depends(current_user)) -> dict:
    return {"email": user.email}
