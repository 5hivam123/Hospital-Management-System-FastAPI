
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.models import patient, doctor
from app.routers import patients, doctors
from app.database import engine, Base
from app.models.patient import Patient
from fastapi.middleware.cors import CORSMiddleware
# from app.routers import patients


@asynccontextmanager
async def lifespan(app: FastAPI):

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    yield

    await engine.dispose()


app = FastAPI(
    title="Hospital Management System",
    description="Backend API for Hospital Management",
    version="1.0.0",
    lifespan=lifespan
)

app.include_router(patients.router)


@app.get("/")
async def home():
    return {
        "message": "Welcome to Hospital Management System",
        "status": "Running Successfully"
    }
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(patients.router)
app.include_router(doctors.router)