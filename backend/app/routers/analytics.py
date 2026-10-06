from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.application import Application
from app.models.bookmark import Bookmark
from app.models.problem import Problem
from app.models.student_profile import StudentProfile
from app.models.student_skill import StudentSkill
from app.models.team import Team
from app.models.team_member import TeamMember
from app.models.user import User, UserRole
from app.schemas.analytics import (
    OrganizationDashboardStats,
    ProblemPerformanceItem,
    SkillProficiencyStat,
    StudentDashboardStats,
)
from app.services.matching_service import MatchingEngine

router = APIRouter()


@router.get(
    "/student",
    response_model=StudentDashboardStats,
    summary="Get analytics and dashboard metrics for student"
)
def get_student_dashboard_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != UserRole.STUDENT and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student dashboard analytics are restricted to students"
        )

    # 1. Profile Completion Calculation
    prof = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    score = 0
    if prof:
        if prof.bio and len(prof.bio.strip()) > 10:
            score += 20
        if prof.college and prof.college.strip():
            score += 15
        if prof.department and prof.department.strip():
            score += 15
        if prof.year and prof.year.strip():
            score += 10
        if prof.experience and prof.experience.strip():
            score += 15
        if (prof.github_url and prof.github_url.strip()) or (prof.portfolio_url and prof.portfolio_url.strip()):
            score += 10

    # Skills check
    st_skills = db.query(StudentSkill).filter(StudentSkill.student_id == current_user.id).all()
    if len(st_skills) >= 1:
        score += 15
    profile_completion = min(100, max(0, score))

    # 2. Counts
    skills_count = len(st_skills)
    bookmarks_count = db.query(Bookmark).filter(Bookmark.student_id == current_user.id).count()

    apps = db.query(Application).filter(Application.student_id == current_user.id).all()
    apps_total = len(apps)
    apps_pending = sum(1 for a in apps if a.status == "pending")
    apps_accepted = sum(1 for a in apps if a.status == "accepted")
    apps_rejected = sum(1 for a in apps if a.status == "rejected")

    # Active teams
    active_teams_count = db.query(TeamMember).filter(TeamMember.user_id == current_user.id).count()

    # 3. Matching and Domain Stats against all Open Problems
    open_problems = db.query(Problem).filter(Problem.status == "Open").all()
    
    st_skills_dict = [
        {"name": ss.skill.name, "proficiency": ss.proficiency, "years_experience": ss.years_experience}
        for ss in st_skills if ss.skill
    ]
    st_prof_dict = {
        "bio": prof.bio if prof else "",
        "department": prof.department if prof else "",
    }

    match_scores = []
    domain_counts: Dict[str, int] = {}
    missing_skill_counter: Dict[str, int] = {}
    ranked_problems = []

    for p in open_problems:
        prob_dict = {
            "category": p.category,
            "domain": p.domain,
            "difficulty": p.difficulty,
        }
        prob_skills = [
            {"name": ps.skill.name, "required_level": ps.required_level, "is_required": ps.is_required}
            for ps in p.skills if ps.skill
        ]

        res = MatchingEngine.calculate_match(st_skills_dict, st_prof_dict, prob_dict, prob_skills)
        match_scores.append(res["match_percentage"])

        if res["match_percentage"] >= 50 and p.domain:
            domain_counts[p.domain] = domain_counts.get(p.domain, 0) + 1

        for ms in res.get("missing_skills", []):
            missing_skill_counter[ms] = missing_skill_counter.get(ms, 0) + 1

        ranked_problems.append({
            "id": p.id,
            "title": p.title,
            "category": p.category,
            "domain": p.domain,
            "difficulty": p.difficulty,
            "organization_name": p.organization.full_name if p.organization else "Partner Org",
            "match_percentage": round(res["match_percentage"], 1),
            "matching_skills": res["matching_skills"],
            "missing_skills": res["missing_skills"],
        })

    average_match = round(sum(match_scores) / len(match_scores), 1) if match_scores else 0.0

    # Sort domains by frequency
    sorted_domains = sorted(domain_counts.keys(), key=lambda d: domain_counts[d], reverse=True)[:4]

    # Top 3 recommended problems
    ranked_problems.sort(key=lambda x: x["match_percentage"], reverse=True)
    top_recommended = ranked_problems[:3]

    # Skills breakdown
    skills_breakdown = [
        SkillProficiencyStat(
            name=ss.skill.name,
            proficiency=ss.proficiency,
            years_experience=float(ss.years_experience or 1.0)
        )
        for ss in st_skills if ss.skill
    ]

    # 4. Data-driven AI insights
    ai_insights = []
    if skills_count > 0:
        top_skill = skills_breakdown[0].name
        ai_insights.append(f"Your primary technical foundation includes {top_skill} with strong domain adaptability.")
    else:
        ai_insights.append("Add your technical skills to your profile to unlock personalized AI challenge matching.")

    if missing_skill_counter:
        most_needed_skill = max(missing_skill_counter.items(), key=lambda item: item[1])
        ai_insights.append(
            f"Learning {most_needed_skill[0]} will increase your match eligibility with {most_needed_skill[1]} active challenge(s)."
        )

    if apps_accepted > 0:
        ai_insights.append(f"Great job! You have {apps_accepted} accepted application(s). Check your Team Workspace to collaborate.")
    elif apps_pending > 0:
        ai_insights.append(f"You have {apps_pending} pending application(s) awaiting organization review.")
    else:
        ai_insights.append("Explore the Problem Bank to submit applications to industry partner challenges.")

    return StudentDashboardStats(
        profile_completion=profile_completion,
        skills_count=skills_count,
        bookmarks_count=bookmarks_count,
        applications_total=apps_total,
        applications_pending=apps_pending,
        applications_accepted=apps_accepted,
        applications_rejected=apps_rejected,
        active_teams_count=active_teams_count,
        average_match_score=average_match,
        top_domains=sorted_domains,
        skills_breakdown=skills_breakdown,
        top_recommended_problems=top_recommended,
        ai_insights=ai_insights,
    )


@router.get(
    "/organization",
    response_model=OrganizationDashboardStats,
    summary="Get analytics and dashboard metrics for organization"
)
def get_organization_dashboard_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != UserRole.ORGANIZATION and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Organization dashboard analytics are restricted to organizations"
        )

    # Fetch problems owned by organization
    my_problems = (
        db.query(Problem)
        .filter(Problem.organization_id == current_user.id)
        .all()
    )

    total_problems = len(my_problems)
    open_problems = sum(1 for p in my_problems if p.status == "Open")
    closed_problems = sum(1 for p in my_problems if p.status == "Closed")

    # Fetch all applications for these problems
    problem_ids = [p.id for p in my_problems]
    all_apps = (
        db.query(Application)
        .filter(Application.problem_id.in_(problem_ids))
        .all() if problem_ids else []
    )

    total_apps = len(all_apps)
    pending_apps = sum(1 for a in all_apps if a.status == "pending")
    accepted_apps = sum(1 for a in all_apps if a.status == "accepted")
    rejected_apps = sum(1 for a in all_apps if a.status == "rejected")

    # Active teams for organization problems
    active_teams = (
        db.query(Team)
        .filter(Team.problem_id.in_(problem_ids))
        .count() if problem_ids else 0
    )

    # Problem-level performance
    performance_items = []
    all_applicant_scores = []
    skill_mentions: Dict[str, int] = {}

    for p in my_problems:
        p_apps = [a for a in all_apps if a.problem_id == p.id]
        p_accepted = sum(1 for a in p_apps if a.status == "accepted")

        # Problem skills for matching
        p_skills = [
            {"name": ps.skill.name, "required_level": ps.required_level, "is_required": ps.is_required}
            for ps in p.skills if ps.skill
        ]
        p_dict = {"category": p.category, "domain": p.domain, "difficulty": p.difficulty}

        # Calculate average match of applicants
        app_scores = []
        for a in p_apps:
            st = a.student
            st_skills = [
                {"name": ss.skill.name, "proficiency": ss.proficiency, "years_experience": ss.years_experience}
                for ss in st.skills if ss.skill
            ]
            st_prof = {
                "bio": st.student_profile.bio if st.student_profile else "",
                "department": st.student_profile.department if st.student_profile else "",
            }
            res = MatchingEngine.calculate_match(st_skills, st_prof, p_dict, p_skills)
            app_scores.append(res["match_percentage"])
            all_applicant_scores.append(res["match_percentage"])

            for m_sk in res.get("matching_skills", []):
                skill_mentions[m_sk] = skill_mentions.get(m_sk, 0) + 1

        avg_p_match = round(sum(app_scores) / len(app_scores), 1) if app_scores else 0.0

        performance_items.append(
            ProblemPerformanceItem(
                id=p.id,
                title=p.title,
                status=p.status,
                difficulty=p.difficulty,
                category=p.category,
                domain=p.domain,
                applications_count=len(p_apps),
                accepted_count=p_accepted,
                average_match_score=avg_p_match,
            )
        )

    avg_cand_match = round(sum(all_applicant_scores) / len(all_applicant_scores), 1) if all_applicant_scores else 0.0

    # Data-driven AI insights
    ai_insights = []
    if total_problems == 0:
        ai_insights.append("Publish your first real-world challenge to begin receiving verified student applications.")
    else:
        if skill_mentions:
            top_matched = max(skill_mentions.items(), key=lambda item: item[1])
            ai_insights.append(
                f"Most student applicants demonstrate verified proficiency in {top_matched[0]}."
            )
        if total_apps > 0:
            ai_insights.append(
                f"Candidate average match score across your challenges is {avg_cand_match}%."
            )
        if pending_apps > 0:
            ai_insights.append(
                f"You have {pending_apps} pending application(s) awaiting your review."
            )
        else:
            ai_insights.append("All current applications have been reviewed.")

    return OrganizationDashboardStats(
        total_problems=total_problems,
        open_problems=open_problems,
        closed_problems=closed_problems,
        total_applications=total_apps,
        pending_applications=pending_apps,
        accepted_applications=accepted_apps,
        rejected_applications=rejected_apps,
        active_teams=active_teams,
        average_candidate_match=avg_cand_match,
        problem_performance=performance_items,
        ai_insights=ai_insights,
    )
