from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.problem import Problem
from app.models.user import User, UserRole
from app.routers.problems import _format_problem_response
from app.schemas.recommendation import (
    MatchBreakdown,
    SkillGapItem,
    SkillGapResponse,
    StudentRecommendation,
)
from app.services.matching_service import MatchingEngine

router = APIRouter()


@router.get(
    "/problems",
    response_model=List[StudentRecommendation],
    summary="Get personalized problem recommendations for current student"
)
def get_student_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != UserRole.STUDENT and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student recommendations are tailored for student innovators"
        )

    # Fetch all open problems
    problems = (
        db.query(Problem)
        .filter(Problem.status == "Open")
        .order_by(Problem.created_at.desc())
        .all()
    )

    # Current student's skills and profile
    st_skills = [
        {"name": ss.skill.name, "proficiency": ss.proficiency, "years_experience": ss.years_experience}
        for ss in current_user.skills if ss.skill
    ]
    st_prof = {
        "bio": current_user.student_profile.bio if current_user.student_profile else "",
        "department": current_user.student_profile.department if current_user.student_profile else "",
    }

    recommendations = []
    for p in problems:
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
        prob_resp = _format_problem_response(p, current_user, db)

        recommendations.append(
            StudentRecommendation(
                problem=prob_resp,
                match=MatchBreakdown(
                    match_percentage=match_res["match_percentage"],
                    matching_skills=match_res["matching_skills"],
                    missing_skills=match_res["missing_skills"],
                    explanation=match_res["explanation"],
                    skill_gap_recommendations=match_res["skill_gap_recommendations"],
                    score_factors=match_res.get("score_factors"),
                ),
            )
        )

    # Sort descending by match percentage
    recommendations.sort(key=lambda x: x.match.match_percentage, reverse=True)
    return recommendations


@router.get(
    "/skill-gaps",
    response_model=SkillGapResponse,
    summary="Get personalized skill gaps and problems unlocked by learning each skill"
)
def get_student_skill_gaps(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != UserRole.STUDENT and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Skill gap analytics are tailored for student innovators"
        )

    # Student skills
    student_skills_names = [ss.skill.name for ss in current_user.skills if ss.skill]
    student_skills_lower = {s.lower() for s in student_skills_names}

    open_problems = (
        db.query(Problem)
        .filter(Problem.status == "Open")
        .all()
    )

    # Missing skill map: skill_name -> {count: int, unlocked_problems: set()}
    missing_map = {}

    for p in open_problems:
        for ps in p.skills:
            if ps.skill:
                sk_name = ps.skill.name
                if sk_name.lower() not in student_skills_lower:
                    if sk_name not in missing_map:
                        missing_map[sk_name] = {
                            "unlocked_problems": set()
                        }
                    missing_map[sk_name]["unlocked_problems"].add(p.title)

    # Convert to SkillGapItem list
    skill_gaps = []
    for sk_name, data in missing_map.items():
        problems_list = sorted(list(data["unlocked_problems"]))
        skill_gaps.append(
            SkillGapItem(
                skill=sk_name,
                missing_in_problems_count=len(problems_list),
                unlocked_problems=problems_list,
                recommended_action=f"Improve {sk_name} fundamentals and complete reference projects to unlock {len(problems_list)} challenge(s)."
            )
        )

    # Sort by number of problems unlocked descending
    skill_gaps.sort(key=lambda x: x.missing_in_problems_count, reverse=True)

    return SkillGapResponse(
        student_skills=student_skills_names,
        total_open_problems=len(open_problems),
        skill_gaps=skill_gaps
    )

