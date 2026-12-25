
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.utils.dependencies import require_role
from app.models.doctor import Doctor
from app.schemas.user import DoctorAccountCreate

from app.database import get_db
from app.models.user import User
from app.utils.dependencies import get_current_user
from app.schemas.user import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse
)
from app.utils.security import hash_password, verify_password
from app.utils.jwt import create_access_token

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# User Registration
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
async def register_user(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )

    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        role="patient"
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    return new_user


# User Login
@router.post(
    "/login",
    response_model=TokenResponse
)
async def login_user(
    user_data: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )

    user = result.scalar_one_or_none()

    if not user or not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    access_token = create_access_token(
        data={
            "sub": str(user.id),
            "role": user.role
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }
@router.get("/me", response_model=UserResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user

@router.get("/admin-only")
async def admin_only(
    current_user: User = Depends(require_role("admin"))
):
    return {
        "message": "Welcome Admin! Access granted.",
        "admin_name": current_user.name,
        "role": current_user.role
    }

@router.post(
    "/create-doctor-account",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_doctor_account(
    account_data: DoctorAccountCreate,
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(require_role("admin"))
):
    # Find existing doctor
    doctor = await db.get(Doctor, account_data.doctor_id)

    if doctor is None:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    # Check if email is already registered
    result = await db.execute(
        select(User).where(User.email == doctor.email)
    )
    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="An account already exists for this email"
        )

    # Check if doctor already has an account
    result = await db.execute(
        select(User).where(User.doctor_id == doctor.id)
    )
    existing_account = result.scalar_one_or_none()

    if existing_account:
        raise HTTPException(
            status_code=400,
            detail="This doctor already has a login account"
        )

    # Create doctor user account
    new_user = User(
        name=doctor.name,
        email=doctor.email,
        hashed_password=hash_password(account_data.password),
        role="doctor",
        doctor_id=doctor.id
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    return new_user
