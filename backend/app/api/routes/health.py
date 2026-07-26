from fastapi import APIRouter

router = APIRouter(
    prefix="/health",
    tags=["Health"]
)


@router.get("/")
def health_check() -> dict:
    return {
        "status": "healthy",
        "service": "CareerPilot AI API",
        "version": "0.1.0"
    }