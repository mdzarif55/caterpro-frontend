# CaterPro Frontend

Premium Next.js App Router frontend for **CaterPro** — a catering marketplace connecting customers with verified catering professionals.

## Tech Stack
- **Framework**: Next.js App Router + TypeScript
- **Styling**: Tailwind CSS v4 with custom CaterPro hospitality palette (`#173D32`, `#FAF8F3`, `#C6A46C`)
- **Typography**: DM Serif Display (headings) + Inter (UI & dashboards)
- **Authentication**: BetterAuth (MongoDB adapter + JWT plugin, Google OAuth optional)
- **Charts & UI**: Recharts, Framer Motion, Lucide Icons, Sonner, jsPDF

## Setup

```bash
npm install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_API_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, and MONGODB_URI
npm run dev
```

## Build & Start

```bash
npm run build
npm start
```

## Routes Overview
- **Public**: `/`, `/packages`, `/packages/[id]`, `/about`, `/contact`, `/privacy-policy`, `/terms`, `/unauthorized`
- **Auth**: `/login`, `/register`
- **Customer Dashboard**: `/dashboard/customer`, `/bookings`, `/bookings/[id]`, `/payments/result`, `/profile`
- **Manager Dashboard**: `/dashboard/manager`, `/packages` (with inline Menu Builder), `/bookings`, `/events`, `/payments`, `/profile`
- **Admin Dashboard**: `/dashboard/admin`, `/managers`, `/customers`, `/packages`, `/categories`, `/bookings`, `/transactions`

## Security Notes
- Role assignment is locked server-side (`input: false`, default `customer`).
- Authenticated requests attach short-lived BetterAuth JWT tokens verified cryptographically by the Express backend.
- Booking totals and payment statuses are never trusted from the client.
