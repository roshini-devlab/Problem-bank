from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class TeamMemberOut(BaseModel):
    id: int
    user_id: int
    full_name: str
    email: str
    role: str
    joined_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TeamTaskCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    status: str = Field("TODO", description="TODO, IN_PROGRESS, COMPLETED")
    priority: str = Field("MEDIUM", description="LOW, MEDIUM, HIGH")
    due_date: Optional[datetime] = None


class TeamTaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=255)
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None


class TeamTaskOut(BaseModel):
    id: int
    team_id: int
    title: str
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    assignee_name: Optional[str] = None
    status: str
    priority: str
    due_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TeamCreate(BaseModel):
    problem_id: int
    name: str = Field(..., min_length=3, max_length=255)
    description: Optional[str] = None


class TeamUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=3, max_length=255)
    description: Optional[str] = None
    status: Optional[str] = None


class TeamResponse(BaseModel):
    id: int
    problem_id: int
    problem_title: Optional[str] = None
    name: str
    description: Optional[str] = None
    created_by: int
    leader_name: Optional[str] = None
    status: str
    required_team_size: Optional[int] = 3
    members: List[TeamMemberOut] = []
    tasks: List[TeamTaskOut] = []
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AddMemberRequest(BaseModel):
    user_id: int
    role: str = "member"
