
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.doctor import Doctor
from app.schemas.doctor import DoctorCreate, DoctorResponse


router = APIRouter(
    prefix="/doctors",
    tags=["Doctors"]
)


# CREATE DOCTOR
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


# GET ALL DOCTORS
@router.get("/", response_model=list[DoctorResponse])
async def get_all_doctors(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Doctor))

    doctors = result.scalars().all()

    return doctors


# GET DOCTOR BY ID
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


# UPDATE DOCTOR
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
    doctor.qualification = updated_doctor.qualification
    doctor.experience = updated_doctor.experience
    doctor.phone = updated_doctor.phone
    doctor.email = updated_doctor.email

    await db.commit()
    await db.refresh(doctor)

    return doctor


# DELETE DOCTOR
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
