
from pydantic import BaseModel, Field


class PatientCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    age: int = Field(gt=0, le=120)
    gender: str
    disease: str

class PatientResponse(BaseModel):
    id: int
    name: str
    age: int
    gender: str
    disease: str
