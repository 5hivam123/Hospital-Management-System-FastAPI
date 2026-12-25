# Hospital Management System

A full-stack hospital management app with a **FastAPI** backend (async SQLAlchemy + SQLite) and a **React** frontend. It manages patients, doctors and appointments, with JWT login and role-based dashboards.

## Features

- JWT authentication with bcrypt password hashing
- Three roles: **admin**, **doctor**, **patient**
- Create, read, update and delete for patients, doctors and appointments
- Admin dashboard with analytics
- Doctors can view their own appointments and mark them Confirmed, Completed or Cancelled
- Patient dashboard (placeholder for now)

## Tech Stack

| Layer | Tools |
|---|---|
| Backend | FastAPI, SQLAlchemy 2 (async), Pydantic 2, SQLite (aiosqlite) |
| Auth | python-jose (JWT), Passlib + bcrypt |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Axios, Recharts |

## Architecture

```mermaid
flowchart LR
    U([User]) --> F["React + Vite<br/>:5173"]
    F -->|"Axios + JWT"| R["FastAPI routers<br/>:8000"]
    R --> A["Auth and role checks"]
    R --> O["SQLAlchemy async ORM"]
    O --> D[("SQLite<br/>hospital.db")]
```

## Login Flow

```mermaid
flowchart TD
    S([Open /login]) --> C["Enter email and password"]
    C --> V{"Credentials valid?"}
    V -->|No| E["401 error"]
    E --> C
    V -->|Yes| I{"Account active?"}
    I -->|No| X["403 error"]
    I -->|Yes| T["Issue JWT"]
    T --> RL{"Role?"}
    RL -->|admin| AD["Admin dashboard"]
    RL -->|doctor| DD["Doctor dashboard"]
    RL -->|patient| PD["Patient dashboard"]
```

## Appointment Flow

```mermaid
sequenceDiagram
    actor Admin
    actor Doctor
    participant API as FastAPI
    participant DB as SQLite
    Admin->>API: POST /appointments/
    API->>DB: Check patient and doctor, then save
    API-->>Admin: 201 Created (Scheduled)
    Doctor->>API: GET /appointments/my-appointments
    API->>DB: Fetch own appointments
    API-->>Doctor: List with patient names
    Doctor->>API: PATCH /appointments/{id}/status
    API->>DB: Update status
    API-->>Doctor: Updated appointment
```

## Database Diagram

```mermaid
erDiagram
    PATIENTS ||--o{ APPOINTMENTS : has
    DOCTORS ||--o{ APPOINTMENTS : attends
    DOCTORS |o--o| USERS : "login account"
    PATIENTS {
        int id PK
        string name
        int age
        string gender
        string disease
    }
    DOCTORS {
        int id PK
        string name
        string specialization
        string qualification
        int experience
        string phone
        string email UK
    }
    APPOINTMENTS {
        int id PK
        int patient_id FK
        int doctor_id FK
        date appointment_date
        time appointment_time
        string reason
        string status
    }
    USERS {
        int id PK
        string name
        string email UK
        string hashed_password
        string role
        int doctor_id FK
        boolean is_active
    }
```

## Project Structure

```
├── app/
│   ├── main.py          # FastAPI app, CORS, routers
│   ├── database.py      # Async engine and session
│   ├── create_admin.py  # Admin account script
│   ├── models/          # SQLAlchemy models
│   ├── schemas/         # Pydantic schemas
│   ├── routers/         # API endpoints
│   └── utils/           # JWT, hashing, role checks
├── frontend/            # React + Vite app
├── migrate_user.py      # Adds users.doctor_id to an old database
└── requirements.txt
```

## Getting Started

**Prerequisites:** Python 3.10+, Node.js 20.19+ or 22.12+, Git

### 1. Clone

```bash
git clone https://github.com/5hivam123/Hospital-Management-System-FastAPI.git
cd Hospital-Management-System-FastAPI
```

### 2. Backend

```bash
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
```

Create a `.env` file in the project root:

```env
SECRET_KEY=replace-with-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Generate a key with `python -c "import secrets; print(secrets.token_hex(32))"`.

```bash
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`, with interactive docs at `/docs`. The database tables are created on first start.

### 3. Create an admin

After starting the server once, run this from the project root in a second terminal (with the virtual environment active):

```bash
python -c "import asyncio, app.models.doctor; from app.create_admin import create_admin; asyncio.run(create_admin())"
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/login`.

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` (creates a patient account) | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Logged in |
| GET | `/auth/admin-only` | Admin |
| POST | `/auth/create-doctor-account` | Admin |
| GET, POST | `/patients/` | Public* |
| GET, PUT, DELETE | `/patients/{id}` | Public* |
| GET, POST | `/doctors/` | Public* |
| GET, PUT, DELETE | `/doctors/{id}` | Public* |
| GET, POST | `/appointments/` | Admin |
| GET, PUT, DELETE | `/appointments/{id}` | Admin |
| GET | `/appointments/my-appointments` | Doctor |
| PATCH | `/appointments/{id}/status` | Doctor |

\* These routes have no authentication yet.

## Known Limitations

- Patient and doctor endpoints are unprotected. Do not use real patient data or deploy this publicly.
- The patient portal is not built yet.

## Author

**Shivam Gupta** · [GitHub](https://github.com/5hivam123) · [LinkedIn](https://linkedin.com/in/shivam-gupta-788131288)
