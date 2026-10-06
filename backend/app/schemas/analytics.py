from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class SkillProficiencyStat(BaseModel):
    name: str
    proficiency: str
    years_experience: float


class ProblemPerformanceItem(BaseModel):
    id: int
    title: str
    status: str
    difficulty: str
    category: str
    domain: str
    applications_count: int
    accepted_count: int
    average_match_score: float


class StudentDashboardStats(BaseModel):
    profile_completion: int
    skills_count: int
    bookmarks_count: int
    applications_total: int
    applications_pending: int
    applications_accepted: int
    applications_rejected: int
    active_teams_count: int
    average_match_score: float
    top_domains: List[str]
    skills_breakdown: List[SkillProficiencyStat]
    top_recommended_problems: List[Dict[str, Any]]
    ai_insights: List[str]


class OrganizationDashboardStats(BaseModel):
    total_problems: int
    open_problems: int
    closed_problems: int
    total_applications: int
    pending_applications: int
    accepted_applications: int
    rejected_applications: int
    active_teams: int
    average_candidate_match: float
    problem_performance: List[ProblemPerformanceItem]
    ai_insights: List[str]
