from fastapi import FastAPI
from app.api.routes.resume import router as resume_router
from app.api.routes.health import router as health_router
from app.core.settings import settings
from app.database.database import Base, engine
from app.database import models
from app.api.routes.v1.matching import router as matching_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for CareerPilot AI",
    version=settings.APP_VERSION,
)
# Register all API routers

app.include_router(
    resume_router,
    prefix=settings.API_PREFIX
)

app.include_router(
    health_router,
    prefix=settings.API_PREFIX
)

app.include_router(
    matching_router,
    prefix=settings.API_PREFIX
)

@app.get("/", tags=["Root"])
def root() -> dict:
    """
    Root endpoint to verify that the API is running.
    """
    return {
        "message": f"{settings.APP_NAME} API is running 🚀",
        "status": "success",
        "version": settings.APP_VERSION,
    }