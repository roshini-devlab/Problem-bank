from typing import Dict, List, Optional
from pydantic import BaseModel
from app.schemas.problem import ProblemResponse
from app.schemas.student import StudentProfileResponse, StudentSkillResponse
from app.schemas.user import UserResponse


class MatchBreakdown(BaseModel):
    match_percentage: int
    matching_skills: List[str]
    missing_skills: List[str]
    explanation: str
    skill_gap_recommendations: List[str]
    score_factors: Optional[Dict[str, float]] = None


class StudentRecommendation(BaseModel):
    problem: ProblemResponse
    match: MatchBreakdown


class MatchingStudentRecommendation(BaseModel):
    student: UserResponse
    profile: Optional[StudentProfileResponse] = None
    skills: List[StudentSkillResponse] = []
    match: MatchBreakdown


class SkillGapItem(BaseModel):
    skill: str
    missing_in_problems_count: int
    unlocked_problems: List[str]
    recommended_action: str


class SkillGapResponse(BaseModel):
    student_skills: List[str]
    total_open_problems: int
    skill_gaps: List[SkillGapItem]

