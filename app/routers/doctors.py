from fastapi import APIRouter

router = APIRouter(
    prefix="/doctors",
    tags=["Doctors"]
)
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Depends, status

from app.database import get_db
from app.models.doctor import Doctor
from app.schemas.doctor import DoctorCreate, DoctorResponse
from sqlalchemy import select
from fastapi import HTTPException
@router.post(
    "/",
    response_model=DoctorResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_doctor(
    doctor: DoctorCreate,
    db: AsyncSession = Depends(get_db)
):
    new_doctor = Doctor(**doctor.model_dump())

    db.add(new_doctor)

    await db.commit()

    await db.refresh(new_doctor)

    return new_doctor

@router.get("/", response_model=list[DoctorResponse])
async def get_all_doctors(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Doctor))

    doctors = result.scalars().all()

    return doctors
@router.get("/", response_model=list[DoctorResponse])
async def get_all_doctors(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Doctor))

    doctors = result.scalars().all()

    return doctors

@router.get("/{doctor_id}", response_model=DoctorResponse)
async def get_doctor(
    doctor_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Doctor).where(Doctor.id == doctor_id)
    )

    doctor = result.scalar_one_or_none()

    if doctor is None:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    return doctor

@router.put("/{doctor_id}", response_model=DoctorResponse)
async def update_doctor(
    doctor_id: int,
    updated_doctor: DoctorCreate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Doctor).where(Doctor.id == doctor_id)
    )

    doctor = result.scalar_one_or_none()

    if doctor is None:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    doctor.name = updated_doctor.name
    doctor.specialization = updated_doctor.specialization
    doctor.qualif
@router.delete("/{doctor_id}")
async def delete_doctor(
    doctor_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Doctor).where(Doctor.id == doctor_id)
    )

    doctor = result.scalar_one_or_none()

    if doctor is None:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    await db.delete(doctor)
    await db.commit()

    return {"message": "Doctor deleted successfully"}
