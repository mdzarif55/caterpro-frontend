<div align="center">

# CaterPro — Frontend

**Premium Catering Marketplace & Event Service Management Platform**

A refined, full-stack hospitality marketplace connecting discerning hosts with verified catering professionals — featuring fixed transparent pricing, role-based dashboards, an AI Catering Assistant, and secure Pay-After-Service checkout via SSLCommerz.

[![Live Website](https://img.shields.io/badge/Live%20Website-caterpro--pied.vercel.app-173D32?style=for-the-badge&logo=vercel&logoColor=white)](https://caterpro-pied.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend%20API-caterpro--backend.vercel.app-C6A46C?style=for-the-badge&logo=express&logoColor=102B24)](https://caterpro-backend.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15%20App%20Router-000000?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>

---

## Live Links & Repositories

| Resource | URL |
| --- | --- |
| **Live Website** | [https://caterpro-pied.vercel.app](https://caterpro-pied.vercel.app) |
| **Live Backend API** | [https://caterpro-backend.vercel.app](https://caterpro-backend.vercel.app) |
| **API Health Check** | [https://caterpro-backend.vercel.app/api/health](https://caterpro-backend.vercel.app/api/health) |
| **Frontend Repository** | [github.com/mdzarif55/caterpro-frontend](https://github.com/mdzarif55/caterpro-frontend) |
| **Backend Repository** | [github.com/mdzarif55/caterpro-backend](https://github.com/mdzarif55/caterpro-backend) |

---

## Project Overview

**CaterPro** replaces unverified quotations, hidden charges, and advance deposit risks with a structured, transparent marketplace:

- **Fixed Per-Person Pricing:** Every package displays its exact price per person, minimum guest requirement, and full included menu. Final totals are strictly calculated server-side (`Price × Guests`).
- **Pay After Service Completion:** Customers pay **zero advance deposits** — secure SSLCommerz checkout opens only after the catering manager marks the event **Completed**.
- **Three Role-Based Dashboards:** Dedicated portals for **Customers**, **Catering Managers**, and **Platform Administrators**.
- **Database-Grounded AI Concierge:** Floating **CaterPro Assistant** powered by Google Gemini, answering questions and recommending packages strictly from live MongoDB catalog data.

---

## Key Features

### Public Experience
- **Editorial Homepage** with hero showcase, trust indicators, category cards, dynamic featured packages, 5-step process, partner CTA, and verified customer testimonials (rendered only when real reviews exist).
- **Catering Services Discovery (`/packages`)** with backend-powered search, category filter, min/max price range, sorting (`price_asc`, `price_desc`, `newest`, `featured`), and pagination.
- **Package Details (`/packages/[id]`)** featuring image gallery, categorized menu items (`Appetizer`, `Main Course`, `Dessert`, `Beverage`), partner details, genuine reviews, and an interactive booking request form.
- **Additional Pages:** `/about`, `/contact`, `/privacy-policy`, `/terms`, `/unauthorized`, custom 404, and branded SVG favicon.

### Authentication & Security
- **BetterAuth** with MongoDB adapter, **JWT plugin (`EdDSA / Ed25519`)**, email/password auth, and **Google OAuth**.
- **Strict RBAC:** Default signup role is locked server-side to `customer` (`input: false`). Users cannot self-assign `manager` or `admin`.
- **Token-Authenticated API Client:** Automatic `credentials: "include"` `/api/auth/token` retrieval with short-lived in-memory caching.
- **Account Security:** Built-in **Change Password** card across all three dashboards (revoking other active sessions).

### Customer Dashboard (`/dashboard/customer`)
- Overview KPIs (total bookings, pending requests, confirmed events, completed events, total paid) and next upcoming event banner.
- Full booking history with pending request cancellation.
- Booking detail view with immutable menu snapshot, 5-step event progress timeline, **Download PDF Summary (`jsPDF`)**, verified post-payment review submission, and prominent **Pay Securely via SSLCommerz** CTA strictly after completion.
- Verified payment result & receipt screen (`/dashboard/customer/payments/result`).

### Catering Manager Dashboard (`/dashboard/manager`)
- Business overview clearly separating **Revenue Received**, **Successful Transactions**, and **Pending Payments**.
- Full **Package CRUD with Inline Dynamic Menu Builder** (add, edit, and remove dishes inside the package form across all 4 food categories).
- Accept or reject incoming booking requests (prices and payment statuses are immutable).
- Strict event workflow progression: `Confirmed` → `Preparation` → `In Progress` → `Completed`.
- Read-only verified transactions view and business profile management.

### Admin Dashboard (`/dashboard/admin`)
- Platform-wide KPIs and **Recharts** visualizations powered by MongoDB aggregations (monthly revenue, booking trends, status distribution, popular packages).
- **Manager Management:** Create new manager accounts with hashed passwords, edit full profiles, **reset passwords directly**, and activate/deactivate accounts.
- **Customer Management:** Search accounts and manage authorized role promotions.
- **Package Moderation:** Full package editor (with inline menu builder), featured toggle, publish/hide toggle, and soft-archiving (preserves historical bookings).
- **Category CRUD**, platform-wide **Booking Management**, **Transaction Management** with admin-controlled refund reconciliation, and **Admin Profile & Security**.

### AI & UX Polish
- Floating **CaterPro AI Assistant** with suggested prompts, typing indicator, live database grounding, and clickable recommended package links.
- Fixed full-height desktop sidebar, persistent notification bell, loading skeletons, empty states, error states, and Sonner toast notifications.
- `images: { unoptimized: true }` and static/ISR rendering for minimal Vercel resource usage.

---

## Brand Design System

| Token | Value | Usage |
| --- | --- | --- |
| Primary | `#173D32` | Deep Forest Green — brand identity & CTAs |
| Primary Dark | `#102B24` | Sidebar, footer & deep headings |
| Secondary | `#FAF8F3` | Warm Ivory — subtle surfaces |
| Accent | `#C6A46C` | Champagne Gold — refined highlights |
| Text | `#252A27` | Charcoal — primary body copy |
| Muted | `#777D77` | Secondary text & metadata |
| Border | `#EAE8E1` | Hairline dividers & card borders |
| Success / Error | `#21865A` / `#D94B4B` | Status indicators |

**Typography:** `DM Serif Display` (editorial headings) + `Inter` (body & dashboard UI)

---

## Technology Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Class Variance Authority + Lucide Icons
- **Motion & Charts:** Framer Motion + Recharts
- **Forms & Validation:** React Hook Form + Zod
- **Authentication:** BetterAuth (MongoDB Adapter + JWT Plugin + Google OAuth)
- **Utilities:** Sonner (notifications), jsPDF (booking summary PDF), date-fns

---

## Route Structure

| Area | Routes |
| --- | --- |
| **Public** | `/`, `/packages`, `/packages/[id]`, `/about`, `/contact`, `/privacy-policy`, `/terms`, `/unauthorized` |
| **Auth** | `/login`, `/register`, `/api/auth/[...all]` |
| **Customer** | `/dashboard/customer`, `/bookings`, `/bookings/[id]`, `/payments/result`, `/profile` |
| **Manager** | `/dashboard/manager`, `/packages`, `/bookings`, `/events`, `/payments`, `/profile` |
| **Admin** | `/dashboard/admin`, `/managers`, `/customers`, `/packages`, `/categories`, `/bookings`, `/transactions`, `/profile` |
| **Internal API** | `/api/admin/create-manager`, `/api/admin/update-manager` |

---

## Local Setup

```bash
# 1. Clone repository
git clone https://github.com/mdzarif55/caterpro-frontend.git
cd caterpro-frontend

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local

# 4. Run development server
npm run dev
```

### Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api

BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=<strong-random-32-char-secret>

MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/caterpro?retryWrites=true&w=majority
MONGODB_DB_NAME=caterpro

# Optional Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

### Google OAuth Redirect URIs
- Local: `http://localhost:3000/api/auth/callback/google`
- Production: `https://caterpro-pied.vercel.app/api/auth/callback/google`

---

## Build & Deployment

```bash
npm run typecheck
npm run build
npm start
```

Deployed on **Vercel** with `images: { unoptimized: true }` and static/ISR rendering across public pages. Set all production environment variables in **Vercel Dashboard → Settings → Environment Variables** (`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, and `BETTER_AUTH_URL` pointing to the live HTTPS domains).

---

<div align="center">

Built with precision for **CaterPro** · [Live Demo](https://caterpro-pied.vercel.app)

</div>
