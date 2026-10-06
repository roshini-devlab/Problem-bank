"""Routers package containing API endpoints."""
from app.routers.auth import router as auth_router
from app.routers.health import router as health_router
from app.routers.students import router as students_router
from app.routers.problems import router as problems_router
from app.routers.applications import router as applications_router
from app.routers.teams import router as teams_router
from app.routers.recommendations import router as recommendations_router

__all__ = [
    "auth_router",
    "health_router",
    "students_router",
    "problems_router",
    "applications_router",
    "teams_router",
    "recommendations_router",
]
