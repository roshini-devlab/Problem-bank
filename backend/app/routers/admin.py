from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.application import Application
from app.models.bookmark import Bookmark
from app.models.problem import Problem
from app.models.team import Team
from app.models.user import User, UserRole
from app.schemas.admin import (
    AdminPlatformStats,
    AdminProblemItem,
    AdminUserItem,
    AdminUserStatusUpdate,
)

router = APIRouter()


def require_admin_user(current_user: User = Depends(get_current_user)) -> User:
    """Dependency enforcing that the caller is an active administrator."""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrative privileges required"
        )
    return current_user


@router.get(
    "/stats",
    response_model=AdminPlatformStats,
    summary="Get platform-wide statistics (Admin only)"
)
def get_admin_platform_stats(
    admin: User = Depends(require_admin_user),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).count()
    total_students = db.query(User).filter(User.role == UserRole.STUDENT).count()
    total_orgs = db.query(User).filter(User.role == UserRole.ORGANIZATION).count()
    total_mentors = db.query(User).filter(User.role == UserRole.MENTOR).count()

    total_problems = db.query(Problem).count()
    active_problems = db.query(Problem).filter(Problem.status == "Open").count()
    total_apps = db.query(Application).count()
    total_teams = db.query(Team).count()
    total_bms = db.query(Bookmark).count()

    return AdminPlatformStats(
        total_users=total_users,
        total_students=total_students,
        total_organizations=total_orgs,
        total_mentors=total_mentors,
        total_problems=total_problems,
        active_problems=active_problems,
        total_applications=total_apps,
        total_teams=total_teams,
        total_bookmarks=total_bms,
    )


@router.get(
    "/users",
    response_model=List[AdminUserItem],
    summary="List and filter platform users (Admin only)"
)
def list_admin_users(
    search: Optional[str] = Query(None, description="Search by name or email"),
    role: Optional[str] = Query(None, description="Filter by user role"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    admin: User = Depends(require_admin_user),
    db: Session = Depends(get_db)
):
    query = db.query(User)

    if search:
        s = f"%{search.strip()}%"
        query = query.filter((User.full_name.ilike(s)) | (User.email.ilike(s)))

    if role:
        query = query.filter(User.role == role)

    if is_active is not None:
        query = query.filter(User.is_active == is_active)

    users = query.order_by(User.created_at.desc()).all()
    return users


@router.put(
    "/users/{user_id}/status",
    response_model=AdminUserItem,
    summary="Activate or deactivate a user (Admin only)"
)
def update_user_status(
    user_id: int,
    status_in: AdminUserStatusUpdate,
    admin: User = Depends(require_admin_user),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if user.id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot deactivate their own account"
        )

    user.is_active = status_in.is_active
    db.commit()
    db.refresh(user)
    return user


@router.get(
    "/problems",
    response_model=List[AdminProblemItem],
    summary="List problems for platform moderation (Admin only)"
)
def list_admin_problems(
    admin: User = Depends(require_admin_user),
    db: Session = Depends(get_db)
):
    problems = db.query(Problem).order_by(Problem.created_at.desc()).all()
    results = []
    for p in problems:
        results.append(
            AdminProblemItem(
                id=p.id,
                title=p.title,
                organization_id=p.organization_id,
                organization_name=p.organization.full_name if p.organization else "Unknown Org",
                category=p.category,
                domain=p.domain,
                difficulty=p.difficulty,
                status=p.status,
                applications_count=len(p.applications),
                created_at=p.created_at,
            )
        )
    return results
