from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class StudentProfileBase(BaseModel):
    bio: Optional[str] = None
    college: Optional[str] = None
    department: Optional[str] = None
    year: Optional[str] = None
    experience: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None


class StudentProfileUpdate(StudentProfileBase):
    pass


class StudentProfileResponse(StudentProfileBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SkillBase(BaseModel):
    name: str
    category: Optional[str] = None


class SkillResponse(SkillBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


class StudentSkillCreate(BaseModel):
    name: str = Field(..., description="Skill name, e.g. Python, React, SQL")
    category: Optional[str] = None
    proficiency: str = Field("Intermediate", description="Beginner, Intermediate, Advanced, Expert")
    years_experience: Optional[float] = Field(1.0, ge=0)


class StudentSkillResponse(BaseModel):
    id: int
    student_id: int
    skill_id: int
    name: str
    category: Optional[str] = None
    proficiency: str
    years_experience: Optional[float] = 1.0

    model_config = ConfigDict(from_attributes=True)
