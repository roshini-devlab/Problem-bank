from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.core.security import create_access_token
from app.db.session import get_db
from app.models.user import User
from app.schemas.token import TokenResponse
from app.schemas.user import UserLoginRequest, UserRegisterRequest, UserResponse
from app.services.user_service import authenticate_user, create_user

router = APIRouter()


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account"
)
def register(user_in: UserRegisterRequest, db: Session = Depends(get_db)):
    """
    Register a new user account.
    
    Accepts:
    - **full_name**: 2 to 100 characters
    - **email**: valid email format
    - **password**: at least 8 characters, containing at least 1 letter and 1 number
    - **role**: student, organization, or mentor (admin cannot be registered here)
    """
    user = create_user(db=db, user_in=user_in)
    return user


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate user and obtain JWT token"
)
def login(credentials: UserLoginRequest, db: Session = Depends(get_db)):
    """
    Authenticate with email and password.
    
    Returns a signed JWT access token and user profile info.
    """
    user = authenticate_user(db=db, email=credentials.email, password=credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Generate access token
    token_payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": user.role.value if hasattr(user.role, "value") else str(user.role),
    }
    access_token = create_access_token(data=token_payload)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get currently authenticated user details"
)
def get_me(current_user: User = Depends(get_current_user)):
    """
    Retrieve user details for the currently authenticated bearer token.
    """
    return current_user
