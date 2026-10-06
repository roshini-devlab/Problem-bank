from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict
from app.schemas.problem import ProblemResponse


class BookmarkResponse(BaseModel):
    id: int
    student_id: int
    problem_id: int
    created_at: datetime
    problem: Optional[ProblemResponse] = None

    model_config = ConfigDict(from_attributes=True)
