from fastapi import APIRouter

router = APIRouter()


@router.get("/health", tags=["health"])
def health_check():
    """Health check endpoint to verify backend service availability."""
    return {
        "status": "ok",
        "service": "problem-bank-backend"
    }
