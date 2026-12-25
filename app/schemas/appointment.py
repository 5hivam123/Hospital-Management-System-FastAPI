
from datetime import date, time

from pydantic import BaseModel, Field, ConfigDict


class AppointmentCreate(BaseModel):

    patient_id: int = Field(gt=0)
    doctor_id: int = Field(gt=0)

    appointment_date: date
    appointment_time: time

    reason: str = Field(
        min_length=3,
        max_length=255
    )

    status: str = "Scheduled"


class AppointmentResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    patient_id: int
    doctor_id: int
    appointment_date: date
    appointment_time: time
    reason: str
    status: str


# Doctor Dashboard Appointment Response
class DoctorAppointmentResponse(BaseModel):

    id: int
    patient_id: int
    patient_name: str
    doctor_id: int
    appointment_date: date
    appointment_time: time
    reason: str
    status: str

class DoctorAppointmentStatusUpdate(BaseModel):
    status: str = Field(
        pattern="^(Confirmed|Completed|Cancelled)$"
    )
