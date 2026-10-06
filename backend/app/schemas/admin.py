from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class AdminPlatformStats(BaseModel):
    total_users: int
    total_students: int
    total_organizations: int
    total_mentors: int
    total_problems: int
    active_problems: int
    total_applications: int
    total_teams: int
    total_bookmarks: int


class AdminUserItem(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminUserStatusUpdate(BaseModel):
    is_active: bool


class AdminProblemItem(BaseModel):
    id: int
    title: str
    organization_id: int
    organization_name: str
    category: str
    domain: str
    difficulty: str
    status: str
    applications_count: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
