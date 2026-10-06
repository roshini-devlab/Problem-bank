from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.routers.auth import router as auth_router
from app.routers.health import router as health_router
from app.routers.students import router as students_router
from app.routers.problems import router as problems_router
from app.routers.applications import router as applications_router
from app.routers.teams import router as teams_router
from app.routers.recommendations import router as recommendations_router
from app.routers.notifications import router as notifications_router
from app.routers.analytics import router as analytics_router
from app.routers.admin import router as admin_router

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for Problem Bank — Connecting organizations with student innovators.",
    version="3.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS if isinstance(settings.CORS_ORIGINS, list) else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(health_router, prefix="/api")
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(students_router, prefix="/api/students", tags=["Students & Skills"])
app.include_router(problems_router, prefix="/api/problems", tags=["Problems & Bookmarks"])
app.include_router(applications_router, prefix="/api/applications", tags=["Applications"])
app.include_router(teams_router, prefix="/api/teams", tags=["Teams & Tasks"])
app.include_router(recommendations_router, prefix="/api/recommendations", tags=["AI Recommendations"])
app.include_router(notifications_router, prefix="/api/notifications", tags=["Notifications"])
app.include_router(analytics_router, prefix="/api/analytics", tags=["Analytics & Dashboards"])
app.include_router(admin_router, prefix="/api/admin", tags=["Admin Platform Moderation"])


@app.get("/", tags=["Root"])
def root():
    """Root endpoint providing service metadata."""
    return {
        "name": settings.APP_NAME,
        "version": "3.0.0",
        "phase": "Phase 3 — Dashboards, Analytics, Notifications & Final Polish",
        "status": "operational",
        "documentation": "/docs"
    }
