from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.skill import Skill
from app.models.student_profile import StudentProfile
from app.models.student_skill import StudentSkill
from app.models.user import User
from app.schemas.student import (
    SkillResponse,
    StudentProfileResponse,
    StudentProfileUpdate,
    StudentSkillCreate,
    StudentSkillResponse,
)

router = APIRouter()


@router.get(
    "/me/profile",
    response_model=StudentProfileResponse,
    summary="Get current student's profile"
)
def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        # Automatically create empty profile if none exists
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


@router.put(
    "/me/profile",
    response_model=StudentProfileResponse,
    summary="Update current student's profile"
)
def update_my_profile(
    profile_in: StudentProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    update_data = profile_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return profile


@router.get(
    "/me/skills",
    response_model=List[StudentSkillResponse],
    summary="List current student's skills"
)
def get_my_skills(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student_skills = (
        db.query(StudentSkill)
        .filter(StudentSkill.student_id == current_user.id)
        .all()
    )
    result = []
    for ss in student_skills:
        result.append(
            StudentSkillResponse(
                id=ss.id,
                student_id=ss.student_id,
                skill_id=ss.skill_id,
                name=ss.skill.name,
                category=ss.skill.category,
                proficiency=ss.proficiency,
                years_experience=ss.years_experience or 1.0,
            )
        )
    return result


@router.post(
    "/me/skills",
    response_model=StudentSkillResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add or update a skill for current student"
)
def add_my_skill(
    skill_in: StudentSkillCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    normalized_name = skill_in.name.strip()
    if not normalized_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Skill name cannot be empty"
        )

    # Find or create skill in global skills catalog
    skill = db.query(Skill).filter(Skill.name.ilike(normalized_name)).first()
    if not skill:
        skill = Skill(name=normalized_name, category=skill_in.category or "General")
        db.add(skill)
        db.flush()

    # Check if student already has this skill
    existing_ss = (
        db.query(StudentSkill)
        .filter(StudentSkill.student_id == current_user.id, StudentSkill.skill_id == skill.id)
        .first()
    )

    if existing_ss:
        existing_ss.proficiency = skill_in.proficiency
        existing_ss.years_experience = skill_in.years_experience
        db.commit()
        db.refresh(existing_ss)
        return StudentSkillResponse(
            id=existing_ss.id,
            student_id=existing_ss.student_id,
            skill_id=skill.id,
            name=skill.name,
            category=skill.category,
            proficiency=existing_ss.proficiency,
            years_experience=existing_ss.years_experience,
        )

    new_ss = StudentSkill(
        student_id=current_user.id,
        skill_id=skill.id,
        proficiency=skill_in.proficiency,
        years_experience=skill_in.years_experience or 1.0,
    )
    db.add(new_ss)
    db.commit()
    db.refresh(new_ss)

    return StudentSkillResponse(
        id=new_ss.id,
        student_id=new_ss.student_id,
        skill_id=skill.id,
        name=skill.name,
        category=skill.category,
        proficiency=new_ss.proficiency,
        years_experience=new_ss.years_experience,
    )


@router.delete(
    "/me/skills/{skill_id}",
    status_code=status.HTTP_200_OK,
    summary="Remove a skill from current student"
)
def remove_my_skill(
    skill_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student_skill = (
        db.query(StudentSkill)
        .filter(StudentSkill.student_id == current_user.id, StudentSkill.skill_id == skill_id)
        .first()
    )
    if not student_skill:
        # Also allow deleting by StudentSkill.id
        student_skill = (
            db.query(StudentSkill)
            .filter(StudentSkill.student_id == current_user.id, StudentSkill.id == skill_id)
            .first()
        )

    if not student_skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found on student profile"
        )

    db.delete(student_skill)
    db.commit()
    return {"message": "Skill removed successfully"}


@router.get(
    "/me/bookmarks",
    summary="Get current student's bookmarked problems"
)
def get_my_bookmarks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from app.models.bookmark import Bookmark
    from app.routers.problems import _format_problem_response
    bookmarks = (
        db.query(Bookmark)
        .filter(Bookmark.student_id == current_user.id)
        .order_by(Bookmark.created_at.desc())
        .all()
    )
    result = []
    for bm in bookmarks:
        result.append({
            "id": bm.id,
            "student_id": bm.student_id,
            "problem_id": bm.problem_id,
            "created_at": bm.created_at,
            "problem": _format_problem_response(bm.problem, current_user, db) if bm.problem else None
        })
    return result


@router.get(
    "/skills/catalog",
    response_model=List[SkillResponse],
    summary="Browse all available skills"
)
def get_skills_catalog(db: Session = Depends(get_db)):
    skills = db.query(Skill).order_by(Skill.category, Skill.name).all()
    return skills
