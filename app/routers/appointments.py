
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db

from app.models.appointment import Appointment
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.user import User
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentResponse,
    DoctorAppointmentResponse,
    DoctorAppointmentStatusUpdate
)
from app.utils.dependencies import require_role


router = APIRouter(
    prefix="/appointments",
    tags=["Appointments"]
)


# CREATE APPOINTMENT - ADMIN
@router.post(
    "/",
    response_model=AppointmentResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_appointment(
    appointment_data: AppointmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    patient = await db.get(Patient, appointment_data.patient_id)

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")

    doctor = await db.get(Doctor, appointment_data.doctor_id)

    if doctor is None:
        raise HTTPException(status_code=404, detail="Doctor not found")

    new_appointment = Appointment(**appointment_data.model_dump())

    db.add(new_appointment)
    await db.commit()
    await db.refresh(new_appointment)

    return new_appointment


# GET ALL APPOINTMENTS - ADMIN
@router.get("/", response_model=list[AppointmentResponse])
async def get_all_appointments(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    result = await db.execute(select(Appointment))
    return result.scalars().all()


# GET DOCTOR'S OWN APPOINTMENTS WITH PATIENT NAME
@router.get(
    "/my-appointments",
    response_model=list[DoctorAppointmentResponse]
)
async def get_my_appointments(
    current_user: User = Depends(require_role("doctor")),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(
            Appointment,
            Patient.name.label("patient_name")
        )
        .join(
            Patient,
            Appointment.patient_id == Patient.id
        )
        .where(
            Appointment.doctor_id == current_user.doctor_id
        )
    )

    rows = result.all()

    return [
        {
            "id": appointment.id,
            "patient_id": appointment.patient_id,
            "patient_name": patient_name,
            "doctor_id": appointment.doctor_id,
            "appointment_date": appointment.appointment_date,
            "appointment_time": appointment.appointment_time,
            "reason": appointment.reason,
            "status": appointment.status
        }
        for appointment, patient_name in rows
    ]

# UPDATE OWN APPOINTMENT STATUS - DOCTOR
@router.patch(
    "/{appointment_id}/status",
    response_model=AppointmentResponse
)
async def update_my_appointment_status(
    appointment_id: int,
    status_data: DoctorAppointmentStatusUpdate,
    current_user: User = Depends(require_role("doctor")),
    db: AsyncSession = Depends(get_db)
):
    # Find appointment
    appointment = await db.get(Appointment, appointment_id)

    if appointment is None:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    # Verify appointment belongs to logged-in doctor
    if appointment.doctor_id != current_user.doctor_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot update another doctor's appointment"
        )

    # Update status
    appointment.status = status_data.status

    await db.commit()
    await db.refresh(appointment)

    return appointment


# GET APPOINTMENT BY ID - ADMIN
@router.get("/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(
    appointment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    appointment = await db.get(Appointment, appointment_id)

    if appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")

    return appointment


# UPDATE APPOINTMENT - ADMIN
@router.put("/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment(
    appointment_id: int,
    updated_data: AppointmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    appointment = await db.get(Appointment, appointment_id)

    if appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")

    patient = await db.get(Patient, updated_data.patient_id)
    doctor = await db.get(Doctor, updated_data.doctor_id)

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")

    if doctor is None:
        raise HTTPException(status_code=404, detail="Doctor not found")

    appointment.patient_id = updated_data.patient_id
    appointment.doctor_id = updated_data.doctor_id
    appointment.appointment_date = updated_data.appointment_date
    appointment.appointment_time = updated_data.appointment_time
    appointment.reason = updated_data.reason
    appointment.status = updated_data.status

    await db.commit()
    await db.refresh(appointment)

    return appointment


# DELETE APPOINTMENT - ADMIN
@router.delete("/{appointment_id}")
async def delete_appointment(
    appointment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    appointment = await db.get(Appointment, appointment_id)

    if appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")

    await db.delete(appointment)
    await db.commit()

    return {"message": "Appointment deleted successfully"}
