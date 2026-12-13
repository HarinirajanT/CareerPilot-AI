from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.ai.llm_client import AIError
from app.api.routes.applications import router as applications_router
from app.api.routes.auth import router as auth_router
from app.api.routes.health import router as health_router
from app.api.routes.resume import router as resume_router
from app.api.routes.v1.matching import router as matching_router
from app.core.settings import settings
from app.database import models  # noqa: F401  (registers the tables)
from app.database.database import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for CareerPilot AI",
    version=settings.APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip().rstrip("/") for o in settings.FRONTEND_ORIGINS.split(",") if o.strip()],
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.exception_handler(AIError)
def ai_error(request: Request, exc: AIError):
    return JSONResponse(status_code=502, content={"detail": str(exc)})


for router in (auth_router, resume_router, matching_router, applications_router, health_router):
    app.include_router(router, prefix=settings.API_PREFIX)


@app.get("/", tags=["Root"])
def root() -> dict:
    return {"message": f"{settings.APP_NAME} API is running", "version": settings.APP_VERSION}
