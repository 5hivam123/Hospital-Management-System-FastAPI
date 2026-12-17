
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.patient import Patient
from app.schemas.patient import PatientCreate, PatientResponse


router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)


# 1. CREATE PATIENT
@router.post(
    "/",
    response_model=PatientResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_patient(
    patient: PatientCreate,
    db: AsyncSession = Depends(get_db)
):

    new_patient = Patient(**patient.model_dump())

    db.add(new_patient)

    await db.commit()

    await db.refresh(new_patient)

    return new_patient


# 2. GET ALL PATIENTS
@router.get(
    "/",
    response_model=list[PatientResponse]
)
async def get_all_patients(
    db: AsyncSession = Depends(get_db)
):

    result = await db.execute(
        select(Patient)
    )

    patients = result.scalars().all()

    return patients


# 3. GET PATIENT BY ID
@router.get(
    "/{patient_id}",
    response_model=PatientResponse
)
async def get_patient(
    patient_id: int,
    db: AsyncSession = Depends(get_db)
):

    result = await db.execute(
        select(Patient).where(Patient.id == patient_id)
    )

    patient = result.scalar_one_or_none()

    if patient is None:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    return patient


# 4. UPDATE PATIENT
@router.put(
    "/{patient_id}",
    response_model=PatientResponse
)
async def update_patient(
    patient_id: int,
    updated_patient: PatientCreate,
    db: AsyncSession = Depends(get_db)
):

    result = await db.execute(
        select(Patient).where(Patient.id == patient_id)
    )

    patient = result.scalar_one_or_none()

    if patient is None:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    patient.name = updated_patient.name
    patient.age = updated_patient.age
    patient.gender = updated_patient.gender
    patient.disease = updated_patient.disease

    await db.commit()

    await db.refresh(patient)

    return patient


# 5. DELETE PATIENT
@router.delete("/{patient_id}")
async def delete_patient(
    patient_id: int,
    db: AsyncSession = Depends(get_db)
):

    result = await db.execute(
        select(Patient).where(Patient.id == patient_id)
    )

    patient = result.scalar_one_or_none()

    if patient is None:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    await db.delete(patient)

    await db.commit()

    return {
        "message": "Patient deleted successfully"
    }
