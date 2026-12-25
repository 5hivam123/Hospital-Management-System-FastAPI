
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base

# Import all models
from app.models import patient, doctor, appointment

# Import all routers
from app.routers import patients, doctors, appointments
from app.routers import patients, doctors, appointments, auth
from app.routers import auth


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


# CORS Configuration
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


# Register Routers
app.include_router(patients.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(auth.router)
app.include_router(appointments.router)

@app.get("/")
async def home():
    return {
        "message": "Welcome to Hospital Management System",
        "status": "Running Successfully"
    }
