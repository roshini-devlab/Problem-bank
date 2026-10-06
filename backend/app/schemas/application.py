from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict
from app.schemas.user import UserResponse
from app.schemas.problem import ProblemResponse


class ApplicationCreate(BaseModel):
    cover_message: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: int
    problem_id: int
    student_id: int
    status: str  # pending, accepted, rejected, withdrawn
    cover_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    problem: Optional[ProblemResponse] = None
    student: Optional[UserResponse] = None

    model_config = ConfigDict(from_attributes=True)
