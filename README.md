# Fluidly — Blood Donation and Request Tracking System

A full-stack blood donation tracking system that bridges **donors**, **patients**, and **blood banks**.

## Project Structure

- `database/schema.sql` — 3NF MySQL 8.0+ schema (`fluidly_db`) with compatibility matrix, users, profiles, donors, patients, blood drives, blood needs, donations, blood units, blood requests, tracker events, contact messages, password resets, and `v_blood_inventory_summary` view.
- `database/seed.sql` — Seed data with realistic records and demo accounts.
- `backend/` — Node.js + Express 5 + `mysql2` REST API with JWT authentication, bcrypt hashing, strict server-side input validation, and transactional blood inventory updates.
- `frontend/` — React 19 + Vite frontend connected to the Express API with role-based routing (`Home`, `DonorDashboard`, `RequesterDashboard`, and `/admin/*` portal).

## Setup Instructions

### 1. MySQL Database
Import [database/schema.sql](database/schema.sql) and [database/seed.sql](database/seed.sql) using MySQL Workbench or the MySQL CLI:

```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

Or configure `backend/.env` (copy from `backend/.env.example`) and run:

```powershell
cd backend
npm run db:setup
npm run db:seed
```

### 2. Backend API

```powershell
cd backend
copy .env.example .env   # update DB_PASSWORD and JWT_SECRET
npm install
npm run dev
```

Runs at `http://localhost:4000` (health check: `GET /api/health`).

### 3. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173` (proxies `/api` requests to `http://localhost:4000`).

## Seeded Demo Accounts

Login accepts **User ID**, **email**, or **digits-only phone number**:

| Role | User ID | Email | Phone | Password | Redirect |
| --- | --- | --- | --- | --- | --- |
| Admin | `AD111222333` | `admin@fluidly.ph` | `09170000001` | `Fluidly@2026` | `/admin` |
| Donor | `DR-2001` | `dilucragvindr31@gmail.com` | `09171234567` | `Donor@2026` | `/` (Donor Dashboard) |
| Patient | `PT-4001` | `kaeya.alberich31@example.com` | `09187654321` | `Patient@2026` | `/` (Requester Dashboard) |

## Input Validation Summary

- **Sign Up**: Full name required; email mode (valid email required) or phone mode (digits only, e.g. `09171234567`); password 8–16 characters with at least 1 digit and 1 special character; confirm password must match.
- **Log In**: Accepts User ID (`AD...`, `DR-...`, `PT-...`, `FL...`), email, or digits-only phone number + required password.
- **Profile Setup**: First/last name, birthday (not future; auto-calculates age), gender, blood type required; middle name, suffix, civil status, nationality optional; height (50–250 cm) & weight (20–300 kg) required for donors (auto-calculates BMI); health issue details required if recent issues = Yes; zip codes digits only (4–6 digits); primary phone digits only & primary email valid; secondary phone/email optional but validated if provided.
- **Donate Form**: Required donor ID/contact/schedule fields, digits-only contact, optional email validated if entered, guardian consent if under 18, extra 12-question medical clearance screening for patient/requester accounts.
- **Blood Request Form**: Auto-fills when requesting for Myself, digits-only contact, optional email validated if entered, 1–10 whole-unit pints, payment method required, server-side credit check when paying with Fluidly credits.
