from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.application import Application
from app.models.problem import Problem
from app.models.user import User, UserRole
from app.routers.problems import _format_problem_response
from app.schemas.application import ApplicationResponse
from app.schemas.user import UserResponse
from app.services.notification_service import create_notification

router = APIRouter()



def _format_application_response(app: Application, user: User, db: Session) -> ApplicationResponse:
    prob_resp = _format_problem_response(app.problem, user, db) if app.problem else None
    student_resp = UserResponse.model_validate(app.student) if app.student else None
    return ApplicationResponse(
        id=app.id,
        problem_id=app.problem_id,
        student_id=app.student_id,
        status=app.status,
        cover_message=app.cover_message,
        created_at=app.created_at,
        updated_at=app.updated_at,
        problem=prob_resp,
        student=student_resp,
    )


@router.get(
    "/my",
    response_model=List[ApplicationResponse],
    summary="Get applications submitted by current student"
)
def get_my_applications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    apps = (
        db.query(Application)
        .filter(Application.student_id == current_user.id)
        .order_by(Application.created_at.desc())
        .all()
    )
    return [_format_application_response(a, current_user, db) for a in apps]


@router.get(
    "/problem/{problem_id}",
    response_model=List[ApplicationResponse],
    summary="Get all applications for an organization's problem"
)
def get_problem_applications(
    problem_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    if problem.organization_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the problem owner can review incoming applications"
        )

    apps = (
        db.query(Application)
        .filter(Application.problem_id == problem_id)
        .order_by(Application.created_at.desc())
        .all()
    )
    return [_format_application_response(a, current_user, db) for a in apps]


@router.post(
    "/{application_id}/accept",
    response_model=ApplicationResponse,
    summary="Accept a student application (Organization only)"
)
def accept_application(
    application_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    if app.problem.organization_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the problem organization can accept applications"
        )

    app.status = "accepted"
    prob_title = app.problem.title if app.problem else "challenge"
    create_notification(
        db, app.student_id, "Application Accepted!",
        f"Congratulations! Your application for '{prob_title}' was accepted by {current_user.full_name}.",
        "APPLICATION"
    )
    db.commit()
    db.refresh(app)
    return _format_application_response(app, current_user, db)


@router.post(
    "/{application_id}/reject",
    response_model=ApplicationResponse,
    summary="Reject a student application (Organization only)"
)
def reject_application(
    application_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    if app.problem.organization_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the problem organization can reject applications"
        )

    app.status = "rejected"
    prob_title = app.problem.title if app.problem else "challenge"
    create_notification(
        db, app.student_id, "Application Status Updated",
        f"Your application status for '{prob_title}' has been updated to rejected.",
        "APPLICATION"
    )
    db.commit()
    db.refresh(app)
    return _format_application_response(app, current_user, db)


@router.post(
    "/{application_id}/withdraw",
    response_model=ApplicationResponse,
    summary="Withdraw an application (Student applicant only)"
)
def withdraw_application(
    application_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    if app.student_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only withdraw your own applications"
        )

    app.status = "withdrawn"
    db.commit()
    db.refresh(app)
    return _format_application_response(app, current_user, db)
