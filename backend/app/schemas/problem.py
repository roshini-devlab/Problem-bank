from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class ProblemSkillIn(BaseModel):
    name: str
    required_level: str = "Intermediate"  # Beginner, Intermediate, Advanced, Expert
    is_required: bool = True


class ProblemSkillOut(BaseModel):
    id: int
    skill_id: int
    name: str
    required_level: str
    is_required: bool

    model_config = ConfigDict(from_attributes=True)


class OrganizationInfo(BaseModel):
    id: int
    full_name: str
    email: str

    model_config = ConfigDict(from_attributes=True)


class ProblemBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    description: str = Field(..., min_length=10)
    category: str = Field(..., max_length=100)
    domain: str = Field(..., max_length=100)
    difficulty: str = Field("Medium", description="Easy, Medium, Hard")
    required_team_size: int = Field(3, ge=1, le=15)
    expected_outcome: Optional[str] = None
    estimated_duration: Optional[str] = None
    status: str = Field("Open", description="Draft, Open, Closed")


class ProblemCreate(ProblemBase):
    skills: List[ProblemSkillIn] = []


class ProblemUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=255)
    description: Optional[str] = Field(None, min_length=10)
    category: Optional[str] = None
    domain: Optional[str] = None
    difficulty: Optional[str] = None
    required_team_size: Optional[int] = Field(None, ge=1, le=15)
    expected_outcome: Optional[str] = None
    estimated_duration: Optional[str] = None
    status: Optional[str] = None
    skills: Optional[List[ProblemSkillIn]] = None


class ProblemResponse(ProblemBase):
    id: int
    organization_id: int
    organization: Optional[OrganizationInfo] = None
    skills: List[ProblemSkillOut] = []
    created_at: datetime
    updated_at: datetime
    match_percentage: Optional[int] = None
    is_bookmarked: Optional[bool] = None
    user_application_status: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class ProblemListResponse(BaseModel):
    items: List[ProblemResponse]
    total: int
    page: int
    size: int
    pages: int
