import enum
import re
from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, field_validator


class UserRole(str, enum.Enum):
    STUDENT = "student"
    ORGANIZATION = "organization"
    MENTOR = "mentor"
    ADMIN = "admin"


class RegisterRole(str, enum.Enum):
    STUDENT = "student"
    ORGANIZATION = "organization"
    MENTOR = "mentor"


class UserRegisterRequest(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: RegisterRole

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters long")
        if len(cleaned) > 100:
            raise ValueError("Full name cannot exceed 100 characters")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        return v.strip().lower()

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if len(v) > 72:
            raise ValueError("Password cannot exceed 72 characters")
        if not re.search(r"[A-Za-z]", v):
            raise ValueError("Password must contain at least one letter")
        if not re.search(r"\d", v):
            raise ValueError("Password must contain at least one number")
        return v


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        return v.strip().lower()


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: UserRole
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
