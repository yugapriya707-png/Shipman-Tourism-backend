# SHIPMAN TOURISM — Full Stack Bus Rental Booking Application

A complete, production-ready **Bus Rental Booking** web application for **SHIPMAN TOURISM** (Sempatti Bus Stand, Dindigul, Tamil Nadu) with separate **frontend** and **backend** folders.

> Exclusively for **BUS RENTALS** (AC Seater, Non-AC Seater, AC Sleeper, Non-AC Sleeper, Luxury Tourist Bus, Mini Bus). No cars, bikes, or taxis.

---

## Project Structure

```
SHIPMAN TOURISM/
├── backend/    # Node.js + Express REST API + Sequelize ORM (PostgreSQL / SQLite dev)
│   └── src/database/schema.postgres.sql   # Complete PostgreSQL DDL schema
└── frontend/   # React + Vite + Tailwind CSS + React Router + Recharts + Axios
```

## Company Details

- **Brand:** SHIPMAN TOURISM
- **Location:** Sempatti Bus Stand, Dindigul, Tamil Nadu
- **Phone:** `8608898610` / `9840775651`
- **Google Maps:** https://maps.app.goo.gl/yNBJAsVANm22QScE6
- **Shop Timings:** 6:00 AM to 8:00 PM
- **Pickup Windows:** Morning 6:00 AM – 9:00 AM | Evening 6:00 PM – 8:00 PM

## Authentication & Security Architecture

### Unified Login Page (`/login`)
- **User Login (Mobile Number + 6-Digit OTP):**
  - Country code selector (default `+91`), mobile number validation, **Send 6-Digit OTP**, 30-second resend countdown, and backend HMAC-SHA256 OTP verification.
  - New users are **automatically registered** on their first successful OTP verification.
  - Supports **Twilio SMS** when `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` are configured in `backend/.env` (otherwise runs in labelled Dev/Test OTP mode).
- **Admin Login (Email + Password):**
  - Exclusive tab on the same `/login` page authenticating against the `admins` table with `bcrypt` (12 rounds).
  - Admin credentials are never exposed in frontend code.
  - Strict Role-Based Access Control (RBAC): every `/api/admin/*` route requires a valid admin JWT.

## Bus Booking Flow (Hidden Price Before Booking)

1. **Public Bus Listing (`/buses`) & Bus Details (`/buses/:id`):**
   - Displays bus images, name, category, seating capacity, AC/Non-AC, facilities, description, and availability status.
   - **No pricing is displayed** on public cards or details pages.
2. **Booking Form (`/book/:busId`):**
   - Collects customer name, mobile, email, pickup location, destination, journey date, optional return date, pickup time, trip type (`One Way`, `Round Trip`, `Multiple Days`), passengers, optional distance, and requirements.
   - Clicking **Calculate Price** computes the complete breakdown securely on the backend (`POST /api/pricing/calculate`): base rental, rental days, distance charges, driver allowance, additional charges, GST taxes, discounts, and final total rental amount.
   - Displays **Confirm Booking** and **Cancel** buttons, generating a unique booking ID (`SM-YYMMDD-XXXXXX`).

## Setup & Running Locally

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env
npm install
npm run seed    # seeds admin, demo customer, 8 buses, pricing, offers, and sample booking
npm start       # runs on http://localhost:5000
```

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev     # runs on http://localhost:5173 (proxies /api & /uploads to :5000)
```

### Switching to PostgreSQL (Production)
1. Install PostgreSQL and create database `shipman_tourism`.
2. Apply the DDL schema in `backend/src/database/schema.postgres.sql` (or let Sequelize auto-sync):
   ```bash
   psql -U postgres -d shipman_tourism -f backend/src/database/schema.postgres.sql
   ```
3. Edit `backend/.env`:
   ```env
   DB_DIALECT=postgres
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_NAME=shipman_tourism
   DB_USER=postgres
   DB_PASSWORD=your_password
   ```
4. Seed initial data:
   ```bash
   cd backend
   npm run seed
   ```
