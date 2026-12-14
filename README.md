# Simple Solutions — Warangal Home Services MVP

A localized, mobile-first Progressive Web App (PWA) built with **Next.js 16 (App Router + Tailwind CSS)** and **Supabase (Postgres + Auth + Storage + Row-Level Security)** for home services across **Warangal, Hanamkonda & Kazipet**.

## Roles & Features

1. **Customer (`/customer`)**
   - Browse Warangal service categories with transparent visit charges (₹99 / ₹149) and bilingual English + Telugu labels.
   - Book a technician by choosing local Tricity zones (*Hanamkonda, Kazipet, Subedari, Nakkalagutta, KU Cross, Warangal Station, etc.*), landmark, date & time slot.
   - Track live booking status (`Requested` → `Assigned` → `In Progress` → `Completed`), call or WhatsApp the assigned technician directly, and submit 1–5 star ratings.

2. **Handyman / Technician (`/handyman`)**
   - Frictionless signup using 10-digit mobile number + password.
   - Select multiple skills, Warangal service zones, experience, UPI ID, and upload Government ID proof to private Supabase Storage (`handyman-docs`).
   - Toggle `ONLINE / OFFLINE` availability, claim open Warangal jobs (once verified), and progress jobs through completion & billing.

3. **Admin Operations HQ (`/admin`)**
   - Review pending handyman applications, inspect uploaded ID proofs via signed URLs, and approve/request changes.
   - **Register Handyman Manually**: Field onboarding tool to create & auto-verify worker accounts over phone or in person.
   - Dispatch/reassign bookings to verified technicians and send 1-click formatted WhatsApp job alerts.
   - Manage Warangal service rate cards and add new neighbourhoods.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Pre-Seeded Demo Accounts (Password: `Warangal@123`)
- **Admin HQ:** `9000000001`
- **Verified Electrician (Ramesh Goud):** `9000000002`
- **Pending Plumber Applicant (Suresh Kumar):** `9000000003`
- **Customer (Priya Reddy):** `9000000004`
