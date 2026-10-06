import math
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user, oauth2_scheme
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.application import Application
from app.models.bookmark import Bookmark
from app.models.problem import Problem
from app.models.problem_skill import ProblemSkill
from app.models.skill import Skill
from app.models.student_profile import StudentProfile
from app.models.student_skill import StudentSkill
from app.models.user import User, UserRole
from app.schemas.application import ApplicationCreate, ApplicationResponse
from app.schemas.bookmark import BookmarkResponse
from app.schemas.problem import (
    OrganizationInfo,
    ProblemCreate,
    ProblemListResponse,
    ProblemResponse,
    ProblemSkillOut,
    ProblemUpdate,
)
from app.schemas.recommendation import MatchBreakdown, MatchingStudentRecommendation
from app.schemas.student import StudentProfileResponse, StudentSkillResponse
from app.schemas.user import UserResponse
from app.services.matching_service import MatchingEngine
from app.services.notification_service import create_notification


router = APIRouter()


def _get_optional_user(
    token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> Optional[User]:
    """Optional user dependency for public endpoints that enhance response for logged in users."""
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload or not payload.get("sub"):
        return None
    try:
        user_id = int(payload["sub"])
        return db.query(User).filter(User.id == user_id, User.is_active == True).first()
    except Exception:
        return None


def _format_problem_response(
    p: Problem,
    student_user: Optional[User] = None,
    db: Optional[Session] = None
) -> ProblemResponse:
    skills_out = [
        ProblemSkillOut(
            id=ps.id,
            skill_id=ps.skill_id,
            name=ps.skill.name if ps.skill else "",
            required_level=ps.required_level,
            is_required=ps.is_required,
        )
        for ps in p.skills
    ]

    org_info = OrganizationInfo(
        id=p.organization.id,
        full_name=p.organization.full_name,
        email=p.organization.email,
    ) if p.organization else None

    match_pct = None
    is_bookmarked = None
    app_status = None

    if student_user and student_user.role == UserRole.STUDENT and db:
        # Check bookmark
        bm = db.query(Bookmark).filter(Bookmark.student_id == student_user.id, Bookmark.problem_id == p.id).first()
        is_bookmarked = bm is not None

        # Check application
        app = db.query(Application).filter(Application.student_id == student_user.id, Application.problem_id == p.id).first()
        if app:
            app_status = app.status

        # Calculate AI match
        st_skills = [
            {"name": ss.skill.name, "proficiency": ss.proficiency, "years_experience": ss.years_experience}
            for ss in student_user.skills if ss.skill
        ]
        st_prof = {
            "bio": student_user.student_profile.bio if student_user.student_profile else "",
            "department": student_user.student_profile.department if student_user.student_profile else "",
        }
        prob_dict = {
            "category": p.category,
            "domain": p.domain,
            "difficulty": p.difficulty,
        }
        prob_skills = [
            {"name": ps.skill.name, "required_level": ps.required_level, "is_required": ps.is_required}
            for ps in p.skills if ps.skill
        ]
        match_res = MatchingEngine.calculate_match(st_skills, st_prof, prob_dict, prob_skills)
        match_pct = match_res.get("match_percentage")

    return ProblemResponse(
        id=p.id,
        organization_id=p.organization_id,
        organization=org_info,
        title=p.title,
        description=p.description,
        category=p.category,
        domain=p.domain,
        difficulty=p.difficulty,
        required_team_size=p.required_team_size,
        expected_outcome=p.expected_outcome,
        estimated_duration=p.estimated_duration,
        status=p.status,
        skills=skills_out,
        created_at=p.created_at,
        updated_at=p.updated_at,
        match_percentage=match_pct,
        is_bookmarked=is_bookmarked,
        user_application_status=app_status,
    )


@router.post(
    "",
    response_model=ProblemResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new problem (Organization only)"
)
def create_problem(
    problem_in: ProblemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role not in [UserRole.ORGANIZATION, UserRole.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only registered organizations can publish problems"
        )

    problem = Problem(
        organization_id=current_user.id,
        title=problem_in.title.strip(),
        description=problem_in.description.strip(),
        category=problem_in.category.strip(),
        domain=problem_in.domain.strip(),
        difficulty=problem_in.difficulty.strip(),
        required_team_size=problem_in.required_team_size,
        expected_outcome=problem_in.expected_outcome,
        estimated_duration=problem_in.estimated_duration,
        status=problem_in.status.strip(),
    )
    db.add(problem)
    db.flush()

    # Associate required skills
    for s_in in problem_in.skills:
        skill_name = s_in.name.strip()
        if not skill_name:
            continue
        skill = db.query(Skill).filter(Skill.name.ilike(skill_name)).first()
        if not skill:
            skill = Skill(name=skill_name, category=problem_in.category)
            db.add(skill)
            db.flush()

        ps = ProblemSkill(
            problem_id=problem.id,
            skill_id=skill.id,
            required_level=s_in.required_level,
            is_required=s_in.is_required,
        )
        db.add(ps)

    db.commit()
    db.refresh(problem)
    return _format_problem_response(problem, current_user, db)


@router.get(
    "/my",
    response_model=List[ProblemResponse],
    summary="List problems created by current organization"
)
def get_my_problems(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role not in [UserRole.ORGANIZATION, UserRole.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizations have an organization problem portfolio"
        )
    problems = (
        db.query(Problem)
        .filter(Problem.organization_id == current_user.id)
        .order_by(Problem.created_at.desc())
        .all()
    )
    return [_format_problem_response(p, current_user, db) for p in problems]


@router.get(
    "",
    response_model=ProblemListResponse,
    summary="Browse and filter problems in the Problem Bank"
)
def list_problems(
    search: Optional[str] = Query(None, description="Search keyword in title, description, domain"),
    category: Optional[str] = Query(None, description="Filter by category"),
    domain: Optional[str] = Query(None, description="Filter by domain"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty"),
    skill: Optional[str] = Query(None, description="Filter by required skill"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status (defaults to Open for students)"),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=50),
    sort_by: str = Query("created_at_desc", description="created_at_desc, created_at_asc, match_desc"),
    optional_user: Optional[User] = Depends(_get_optional_user),
    db: Session = Depends(get_db)
):
    query = db.query(Problem)

    # Status filtering: by default only show Open problems to students / public
    if status_filter:
        query = query.filter(Problem.status.ilike(status_filter))
    else:
        # If organization viewing their own or not specified, default to Open
        query = query.filter(Problem.status == "Open")

    # Search filter
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (Problem.title.ilike(search_term))
            | (Problem.description.ilike(search_term))
            | (Problem.domain.ilike(search_term))
            | (Problem.category.ilike(search_term))
        )

    if category:
        query = query.filter(Problem.category.ilike(category.strip()))

    if domain:
        query = query.filter(Problem.domain.ilike(domain.strip()))

    if difficulty:
        query = query.filter(Problem.difficulty.ilike(difficulty.strip()))

    if skill:
        skill_term = f"%{skill.strip()}%"
        query = query.join(Problem.skills).join(ProblemSkill.skill).filter(Skill.name.ilike(skill_term))

    total = query.distinct().count()

    if sort_by == "created_at_asc":
        query = query.order_by(Problem.created_at.asc())
    else:
        query = query.order_by(Problem.created_at.desc())

    problems = query.offset((page - 1) * size).limit(size).all()

    formatted_items = [
        _format_problem_response(p, optional_user, db) for p in problems
    ]

    # Optional sorting by calculated match percentage
    if sort_by == "match_desc" and optional_user and optional_user.role == UserRole.STUDENT:
        formatted_items.sort(key=lambda x: (x.match_percentage or 0), reverse=True)

    pages = math.ceil(total / size) if size > 0 else 1

    return ProblemListResponse(
        items=formatted_items,
        total=total,
        page=page,
        size=size,
        pages=pages,
    )


@router.get(
    "/{problem_id}",
    response_model=ProblemResponse,
    summary="Get single problem details"
)
def get_problem(
    problem_id: int,
    optional_user: Optional[User] = Depends(_get_optional_user),
    db: Session = Depends(get_db)
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found"
        )
    return _format_problem_response(problem, optional_user, db)


@router.put(
    "/{problem_id}",
    response_model=ProblemResponse,
    summary="Update problem (Owner Organization only)"
)
def update_problem(
    problem_id: int,
    problem_in: ProblemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    if problem.organization_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to modify this problem"
        )

    update_data = problem_in.model_dump(exclude_unset=True)
    skills_in = update_data.pop("skills", None)

    for field, value in update_data.items():
        if value is not None:
            setattr(problem, field, value)

    # If skills were provided, update skills relationship
    if skills_in is not None:
        # Remove existing problem skills
        db.query(ProblemSkill).filter(ProblemSkill.problem_id == problem.id).delete()
        for s_data in skills_in:
            s_name = s_data.get("name", "").strip()
            if not s_name:
                continue
            skill = db.query(Skill).filter(Skill.name.ilike(s_name)).first()
            if not skill:
                skill = Skill(name=s_name, category=problem.category)
                db.add(skill)
                db.flush()
            ps = ProblemSkill(
                problem_id=problem.id,
                skill_id=skill.id,
                required_level=s_data.get("required_level", "Intermediate"),
                is_required=s_data.get("is_required", True),
            )
            db.add(ps)

    db.commit()
    db.refresh(problem)
    return _format_problem_response(problem, current_user, db)


@router.delete(
    "/{problem_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete problem (Owner Organization only)"
)
def delete_problem(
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
            detail="You are not authorized to delete this problem"
        )

    db.delete(problem)
    db.commit()
    return {"message": "Problem deleted successfully"}


# ----------------------------------------------------
# Bookmarks
# ----------------------------------------------------

@router.post(
    "/{problem_id}/bookmark",
    response_model=BookmarkResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Bookmark a problem for student"
)
def bookmark_problem(
    problem_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    existing_bm = db.query(Bookmark).filter(
        Bookmark.student_id == current_user.id,
        Bookmark.problem_id == problem_id
    ).first()
    if existing_bm:
        return BookmarkResponse(
            id=existing_bm.id,
            student_id=existing_bm.student_id,
            problem_id=existing_bm.problem_id,
            created_at=existing_bm.created_at,
            problem=_format_problem_response(problem, current_user, db)
        )

    new_bm = Bookmark(student_id=current_user.id, problem_id=problem_id)
    db.add(new_bm)
    db.commit()
    db.refresh(new_bm)

    return BookmarkResponse(
        id=new_bm.id,
        student_id=new_bm.student_id,
        problem_id=new_bm.problem_id,
        created_at=new_bm.created_at,
        problem=_format_problem_response(problem, current_user, db)
    )


@router.delete(
    "/{problem_id}/bookmark",
    status_code=status.HTTP_200_OK,
    summary="Remove bookmark from problem"
)
def remove_bookmark(
    problem_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    bm = db.query(Bookmark).filter(
        Bookmark.student_id == current_user.id,
        Bookmark.problem_id == problem_id
    ).first()
    if not bm:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bookmark not found")

    db.delete(bm)
    db.commit()
    return {"message": "Bookmark removed"}


# ----------------------------------------------------
# Application submission
# ----------------------------------------------------

@router.post(
    "/{problem_id}/apply",
    response_model=ApplicationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Apply to solve a problem (Students only)"
)
def apply_to_problem(
    problem_id: int,
    application_in: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != UserRole.STUDENT and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can apply to solve problem challenges"
        )

    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    if problem.status != "Open":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This problem is not currently accepting applications"
        )

    # Check duplicate application
    existing_app = db.query(Application).filter(
        Application.problem_id == problem_id,
        Application.student_id == current_user.id
    ).first()

    if existing_app:
        if existing_app.status == "withdrawn":
            # Re-open withdrawn application
            existing_app.status = "pending"
            existing_app.cover_message = application_in.cover_message
            create_notification(
                db, current_user.id, "Application Submitted",
                f"Your application for '{problem.title}' was submitted successfully.", "APPLICATION"
            )
            create_notification(
                db, problem.organization_id, "New Applicant",
                f"{current_user.full_name} applied to solve '{problem.title}'.", "APPLICATION"
            )
            db.commit()
            db.refresh(existing_app)
            return ApplicationResponse(
                id=existing_app.id,
                problem_id=existing_app.problem_id,
                student_id=existing_app.student_id,
                status=existing_app.status,
                cover_message=existing_app.cover_message,
                created_at=existing_app.created_at,
                updated_at=existing_app.updated_at,
                problem=_format_problem_response(problem, current_user, db),
                student=UserResponse.model_validate(current_user)
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied to this problem"
        )

    new_app = Application(
        problem_id=problem_id,
        student_id=current_user.id,
        status="pending",
        cover_message=application_in.cover_message,
    )
    db.add(new_app)
    create_notification(
        db, current_user.id, "Application Submitted",
        f"Your application for '{problem.title}' was submitted successfully.", "APPLICATION"
    )
    create_notification(
        db, problem.organization_id, "New Applicant",
        f"{current_user.full_name} applied to solve '{problem.title}'.", "APPLICATION"
    )
    db.commit()
    db.refresh(new_app)

    return ApplicationResponse(
        id=new_app.id,
        problem_id=new_app.problem_id,
        student_id=new_app.student_id,
        status=new_app.status,
        cover_message=new_app.cover_message,
        created_at=new_app.created_at,
        updated_at=new_app.updated_at,
        problem=_format_problem_response(problem, current_user, db),
        student=UserResponse.model_validate(current_user)
    )


# ----------------------------------------------------
# Matching students for organization
# ----------------------------------------------------

@router.get(
    "/{problem_id}/matching-students",
    response_model=List[MatchingStudentRecommendation],
    summary="Get recommended matching students for problem (Organization only)"
)
def get_matching_students(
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
            detail="Only the owning organization can view matching student recommendations"
        )

    prob_dict = {
        "category": problem.category,
        "domain": problem.domain,
        "difficulty": problem.difficulty,
    }
    prob_skills = [
        {"name": ps.skill.name, "required_level": ps.required_level, "is_required": ps.is_required}
        for ps in problem.skills if ps.skill
    ]

    # Query active students
    students = db.query(User).filter(User.role == UserRole.STUDENT, User.is_active == True).all()

    recommendations = []
    for s in students:
        st_skills_data = [
            {"name": ss.skill.name, "proficiency": ss.proficiency, "years_experience": ss.years_experience}
            for ss in s.skills if ss.skill
        ]
        st_prof_data = {
            "bio": s.student_profile.bio if s.student_profile else "",
            "department": s.student_profile.department if s.student_profile else "",
        }
        match_result = MatchingEngine.calculate_match(st_skills_data, st_prof_data, prob_dict, prob_skills)

        profile_out = StudentProfileResponse.model_validate(s.student_profile) if s.student_profile else None
        skills_out = [
            StudentSkillResponse(
                id=ss.id,
                student_id=ss.student_id,
                skill_id=ss.skill_id,
                name=ss.skill.name,
                category=ss.skill.category,
                proficiency=ss.proficiency,
                years_experience=ss.years_experience or 1.0,
            )
            for ss in s.skills if ss.skill
        ]

        recommendations.append(
            MatchingStudentRecommendation(
                student=UserResponse.model_validate(s),
                profile=profile_out,
                skills=skills_out,
                match=MatchBreakdown(
                    match_percentage=match_result["match_percentage"],
                    matching_skills=match_result["matching_skills"],
                    missing_skills=match_result["missing_skills"],
                    explanation=match_result["explanation"],
                    skill_gap_recommendations=match_result["skill_gap_recommendations"],
                    score_factors=match_result.get("score_factors"),
                ),
            )
        )

    # Sort descending by match percentage
    recommendations.sort(key=lambda x: x.match.match_percentage, reverse=True)
    return recommendations
