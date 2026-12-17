
from pydantic import BaseModel, Field, ConfigDict, EmailStr


class DoctorCreate(BaseModel):

    name: str = Field(min_length=2, max_length=100)

    specialization: str = Field(min_length=2, max_length=100)

    qualification: str

    experience: int = Field(ge=0, le=60)

    phone: str = Field(min_length=10, max_length=15)

    email: EmailStr


class DoctorResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    specialization: str
    qualification: str
    experience: int
    phone: str
    email: EmailStr
