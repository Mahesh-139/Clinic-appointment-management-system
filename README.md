# Clinic Appointment Management System

A production-ready full-stack healthcare appointment scheduling and clinic management application. Built with **React**, **FastAPI**, **PostgreSQL**, and **SQLAlchemy**, featuring automated double-booking prevention, role-based access control, secure medical records & prescription management, in-app notifications, and comprehensive test coverage.

---

## 1. Project Overview

The Clinic Appointment Management System provides seamless end-to-end digital operations for patients and healthcare providers. It eliminates scheduling conflicts at both application and database layers, enforces strict medical confidentiality and ownership permissions, and provides intuitive dashboards for patients and doctors.

### Key Roles
- **Patient**: Searches doctors, books and reschedules appointments, reviews consultations, accesses medical history, downloads doctor-issued prescriptions, and manages their personal profile.
- **Doctor**: Manages weekly consultation schedules and unavailable dates, views upcoming and past visits, completes patient consultations, records symptoms/diagnosis/treatment notes, uploads prescription documents (PDF/images), and accesses shared patient medical history.
- **Admin Verification**: Doctor registrations require valid clinic admin credentials for authorization.

---

## 2. Main Features

### Authentication & Authorization
- **Role-Based Access Control**: Strict segregation between patient and doctor portals (`ProtectedRoute` on frontend, `require_patient`/`require_doctor` on backend).
- **JWT Authentication**: Stateless HS256 tokens with configurable expiration, secure password hashing using `bcrypt`.
- **Session Restoration & Auto-Logout**: Automatic session validation on refresh; clean token eviction on unauthorized requests.
- **Self-Service Account Deletion**: Cascading deletion that removes dependent profiles, bookings, consultations, and notifications cleanly.

### Patient Capabilities
- **Doctor Discovery**: Full search by name, specialization filtering, experience sorting, and day-of-week availability filtering.
- **Appointment Booking**: Real-time slot calculation based on doctors' working schedules, break times, and existing bookings.
- **Rescheduling & Cancellation**: Permitted while in `BOOKED` or `CONFIRMED` states.
- **Medical Records**: Full chronological consultation history with symptoms, diagnoses, treatment plans, and doctor follow-up dates.
- **Prescriptions**: Direct access and secure streaming/download of doctor-uploaded prescription files.
- **Notifications**: Instant alerts when appointments are confirmed, rescheduled, or cancelled, or when a new prescription is issued.

### Doctor Capabilities
- **Schedule Configuration**: Weekly recurring working hours with customizable slot durations (15m, 30m, 45m, 60m), daily break periods, and custom unavailable/vacation dates.
- **Appointment Management**: Single-click status progression (`BOOKED` → `CONFIRMED` → `IN_CONSULTATION` → `COMPLETED` / `CANCELLED`).
- **Consultation Recording**: Structured input of symptoms, diagnosis, treatment, and follow-up timeline attached to the visit.
- **Prescription Upload**: Secure upload of medical prescription documents (PDF, JPG, PNG, WEBP) with automatic patient notification.
- **Patient History Access**: Confidential lookup of past visits and medical records restricted strictly to patients with whom the doctor has shared appointments.

---

## 3. Technology Stack

| Layer | Technology | Description |
|---|---|---|
| **Frontend** | React 18, React Router v6 | Single-Page Application with code splitting |
| **Styling** | Tailwind CSS v3 | Custom clinical theme, responsive utility styling |
| **Animation** | Framer Motion | Page transitions, subtle modal animations |
| **Build Tool** | Vite v5 | Fast HMR dev server and optimized rollup production bundles |
| **Backend** | Python 3.11+, FastAPI | High-performance asynchronous REST API |
| **ORM** | SQLAlchemy 2.0 (Mapped/Declarative) | Database interaction and connection pooling |
| **Validation** | Pydantic v2 | Contract schemas, request validation, serialization |
| **Database** | PostgreSQL | Relational storage with partial unique indices & cascade constraints |
| **Migrations** | Alembic | Version-controlled database schema migrations |
| **Testing** | Pytest, HTTPX, TestClient | Automated unit and integration testing suite |

---

## 4. System Architecture

```
clinic-appointment-management-system/
├── backend/
│   ├── app/
│   │   ├── auth/              # JWT tokens, bcrypt hashing, dependencies & permissions
│   │   ├── database/          # Database engine, connection pooling, Base model
│   │   ├── models/            # SQLAlchemy ORM models (User, Patient, Doctor, Appointment, etc.)
│   │   ├── schemas/           # Pydantic request and response contracts
│   │   ├── routers/           # REST API endpoints mounted under /api
│   │   ├── services/          # Business logic, conflict resolution, notifications
│   │   ├── utils/             # Config loader, secure file upload validators
│   │   └── main.py            # App initialization, CORS, static uploads, health checks
│   ├── migrations/            # Alembic schema migration versions
│   ├── tests/                 # Automated pytest test suites (Phase 2, 3, 4)
│   ├── uploads/               # Stored profile photos and prescription files
│   ├── alembic.ini            # Alembic environment config
│   └── requirements.txt       # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI (Button, Card, Modal, Input, DoctorCard, etc.)
│   │   ├── context/           # AuthContext (state, token management, session restore)
│   │   ├── hooks/             # Custom React hooks (useAuth)
│   │   ├── layouts/           # Responsive layouts (PublicLayout, PatientLayout, DoctorLayout)
│   │   ├── pages/             # Lazy-loaded route pages (public, patient, doctor)
│   │   ├── services/          # Axios HTTP clients per resource
│   │   └── utils/             # Constants, route definitions, helpers
│   ├── public/                # Static web assets
│   ├── package.json           # Node dependencies & npm scripts
│   ├── tailwind.config.js     # Tailwind design system configuration
│   └── vite.config.js         # Vite configuration with API and uploads proxy
├── scripts/
│   ├── backup.py              # Automated PostgreSQL database & uploads backup utility
│   └── restore.py             # Backup restoration utility with verification
├── .env.example               # Environment variables specification
├── .gitignore                 # Protected folders and credentials exclusions
└── README.md                  # System documentation
```

---

## 5. Database Design & Integrity

### Core Schema Tables
1. **`users`**: Base credentials, hashed passwords, roles (`PATIENT`, `DOCTOR`), active status.
2. **`patients`**: 1-to-1 extension of `users` via shared primary key (`id`), profile information, `photo_url`.
3. **`doctors`**: 1-to-1 extension of `users` via shared primary key (`id`), medical specialization, qualifications, experience, `photo_url`.
4. **`doctor_availability`**: Weekly templates with working hours, break windows, and slot durations.
5. **`doctor_unavailable_dates`**: Specific dates when a doctor is on leave or unavailable.
6. **`appointments`**: Patient-doctor appointment bookings with status tracking and reason for visit.
7. **`medical_records`**: Consultation summaries linked 1-to-1 with appointments (symptoms, diagnosis, treatments, follow-up dates).
8. **`prescriptions` & `prescription_items`**: Structured medication records.
9. **`patient_prescription_files`**: Uploaded file-based prescriptions (PDF/images) with notes and timestamps.
10. **`notifications`**: In-app notifications with read status and relation links.

### Double-Booking Prevention
Double-booking is prevented at both the application layer and the database layer:
- **Application Layer**: Slot calculation filters out booked or confirmed visits before offering them to the patient.
- **Database Layer**: A partial unique index `uq_active_appointment_slot` on `appointments (doctor_id, appointment_date, start_time)` for non-cancelled statuses guarantees that even under race conditions, concurrent bookings are rejected with a clean `409 Conflict`.

---

## 6. Environment Configuration

Copy `.env.example` into `backend/.env`:

```bash
cp .env.example backend/.env
```

### Required Variables (`backend/.env`)

```ini
APP_NAME="Clinic Appointment Management System"
ENVIRONMENT=production
DEBUG=false

# PostgreSQL Connection String
DATABASE_URL=postgresql://<username>:<password>@localhost:5432/<dbname>

# JWT Auth Configuration
JWT_SECRET_KEY="<generate_a_secure_random_32_character_key>"
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Allowed CORS Origins (comma-separated for production domains)
CORS_ALLOWED_ORIGINS=http://localhost:5173,https://yourdomain.com

# Appointment Defaults
DEFAULT_SLOT_DURATION_MINUTES=30

# Admin Authorization for Doctor Registrations
ADMIN_EMAIL=admin@clinic.org
ADMIN_PASSWORD_HASH=$2b$12$sUhqZ38e6MTzSIgiV7.PLOAb56J/29KPHCTm74aD0XrRPSsbJ4sfy
```

### Frontend Configuration (`frontend/.env`)

For local development with Vite dev server, no variable is required (Vite automatically proxies `/api` and `/uploads` to `http://localhost:8000`).

For production:
```ini
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

---

## 7. Installation & Setup

### Prerequisites
- Node.js (v18+) and npm
- Python (v3.11+)
- PostgreSQL (v14+) running locally or accessible via network

### Backend Setup

```bash
cd backend

# 1. Create and activate virtual environment
python -m venv .venv
# On Windows:
.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Apply database migrations
alembic upgrade head

# 4. Start the backend development server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 8. API Documentation

Interactive API documentation is generated automatically by FastAPI:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`
- **System Health Check**: `http://localhost:8000/api/health`

### Key API Endpoint Summary

| Module | Method | Path | Description |
|---|---|---|---|
| **Health** | `GET` | `/api/health` | Service and database connectivity health check |
| **Auth** | `POST` | `/api/auth/register/patient` | Register a new patient account |
| **Auth** | `POST` | `/api/auth/register/doctor` | Register a doctor (admin credentials required) |
| **Auth** | `POST` | `/api/auth/login` | Authenticate and obtain JWT token |
| **Auth** | `GET` | `/api/auth/me` | Retrieve authenticated user profile |
| **Appointments**| `POST` | `/api/appointments` | Book an appointment slot |
| **Appointments**| `GET` | `/api/appointments/me` | List appointments for logged-in user |
| **Appointments**| `PATCH` | `/api/appointments/{id}/status` | Advance status (`CONFIRMED`, `COMPLETED`, etc.) |
| **Appointments**| `PATCH` | `/api/appointments/{id}/cancel` | Cancel an appointment |
| **Availability**| `GET` | `/api/availability/{doctor_id}/slots` | Get available booking slots for a date |
| **Availability**| `PUT` | `/api/availability/me` | Doctor updates schedule template |
| **Medical** | `POST` | `/api/medical-records/appointments/{id}` | Create consultation medical record |
| **Medical** | `GET` | `/api/medical-records/me` | Patient views their medical records |
| **Prescriptions**| `POST` | `/api/prescription-files/patient/{id}` | Upload prescription document for patient |
| **Prescriptions**| `GET` | `/api/prescription-files/{id}/download` | Secure streaming/download of prescription |
| **Notifications**| `GET` | `/api/notifications/me` | Retrieve user notification inbox |
| **Notifications**| `PATCH` | `/api/notifications/mark-all-read` | Mark all notifications as read |

---

## 9. Automated Testing

The backend includes a comprehensive automated test suite (51 tests) covering authentication, role isolation, appointment booking and conflict resolution, doctor search, medical record workflows, file upload validation, secure downloads, and cascading deletion.

### Running Backend Tests

```bash
cd backend
.venv\Scripts\activate
pytest -v
```

### Running Frontend Tests & Linting

```bash
cd frontend
npm run lint
npm run build
```

---

## 10. Backup and Recovery

Automated scripts are located in the `scripts/` directory to back up and restore the complete system (PostgreSQL database dump + uploaded medical documents).

### Creating a Backup

```bash
python scripts/backup.py
```
- Reads `DATABASE_URL` from `backend/.env`.
- Invokes `pg_dump` to create a transactional SQL dump.
- Packages the database dump and `backend/uploads/` directory into a timestamped zip archive: `backups/clinic_backup_YYYYMMDD_HHMMSS.zip`.

### Restoring from a Backup

```bash
python scripts/restore.py backups/clinic_backup_YYYYMMDD_HHMMSS.zip --confirm
```
- Validates archive integrity.
- Restores database schema and records via `psql`.
- Unpacks and restores uploaded documents to `backend/uploads/`.

---

## 11. Production Deployment Preparation

### 1. Build the Frontend Production Bundle
```bash
cd frontend
npm run build
```
The optimized, code-split production bundle is emitted to `frontend/dist/`.

### 2. Configure Production Backend
- Set `ENVIRONMENT=production` and `DEBUG=false` in `backend/.env`.
- Set a strong, randomly generated `JWT_SECRET_KEY` (minimum 32 characters).
- Configure production `DATABASE_URL` pointing to your secured PostgreSQL server.
- Set `CORS_ALLOWED_ORIGINS` to your production frontend domain (e.g. `https://clinic.example.com`).

### 3. Production Process Manager (Uvicorn / Gunicorn)
Run FastAPI with a production ASGI server and multiple workers:
```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 127.0.0.1:8000
```

### 4. Reverse Proxy & HTTPS (Nginx Example)
Configure Nginx as a reverse proxy with SSL termination:

```nginx
server {
    listen 80;
    server_name clinic.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name clinic.example.com;

    ssl_certificate /etc/letsencrypt/live/clinic.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/clinic.example.com/privkey.pem;

    # Serve built React frontend
    location / {
        root /var/www/clinic-frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Proxy API and Health endpoints
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Proxy uploads
    location /uploads/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 12. Security Audit & Hardening Summary

- **SQL Injection Prevention**: 100% parameterized queries via SQLAlchemy 2.0 ORM expressions and typed parameters.
- **Strict Role Isolation**: Endpoint decorators verify JWT token claims and database roles; cross-patient appointment and medical record access is blocked with `403 Forbidden` / `404 Not Found`.
- **Confidential Document Protection**: Prescription documents are protected via an authenticated streaming endpoint that validates user relationship prior to transmission.
- **Upload File Hardening**: Whitelisted file extensions (.pdf, .jpg, .png, .webp), MIME type verification, unique UUID filename generation, and strict file size caps (5MB for avatars, 10MB for prescriptions).
- **Security Headers**: Standard defense-in-depth headers applied on every HTTP response:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `X-XSS-Protection: 1; mode=block`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **Sanitized Error Responses**: Global exception handler masks unhandled internal errors and prevents stack trace leakage to clients.
