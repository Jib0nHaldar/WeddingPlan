# 💍 WedPlan — Wedding Planning Platform (Frontend)

**WedPlan** is a full-stack wedding planning platform that connects customers with wedding service providers. Customers can explore wedding services, view vendor details, and submit booking requests. Vendors can manage their services, handle booking requests, and upgrade to a Premium subscription. Admins can manage users, review services, and monitor transactions.

This repository contains the **Next.js frontend**. All business logic, authentication token verification, image uploads, bookings, services, subscriptions, and admin operations are handled by the separate Express + MongoDB backend.

## ✨ Key Features

### 👰 Customer
- Browse approved and active wedding services.
- Search services by name, filter by category and location, and sort by price.
- View multi-image service details; invalid or unavailable listings show a 404 page.
- Submit booking requests with event date, location, and message.
- Track booking status (Pending, Accepted, Rejected, Cancelled) and cancel pending requests.
- Manage display name and profile photo.
- Role-based customer dashboard with stats.

### 🤵 Vendor
- Add, edit, activate/deactivate, and delete services with multiple uploaded images.
- Free Plan allows up to 3 active services (enforced by the server); Premium is unlimited.
- New and edited services are sent back for admin review.
- Review booking requests and accept or reject pending requests once.
- Upgrade to Premium via Stripe Checkout ($29/month); Premium is activated only by a verified Stripe webhook.
- Payment success page polls the backend until Premium is confirmed; cancel page returns to subscription.
- Manage display name, business name, and profile photo.

### 🛡️ Admin
- Overview statistics.
- Manage users with search, role filter, details, block/unblock (admins cannot be blocked and admins cannot block themselves).
- Manage services with search/filter, approve/reject, change status, activate/deactivate, and delete.
- Read-only transactions table populated from Stripe webhook payment records.

### 🎨 UI/UX
- Responsive design built with Tailwind CSS and ShadCN UI components.
- Role-based sidebar dashboards and session guards on every private route.
- Loading skeletons, empty states, inline form errors, API error messages, and custom 404 page.
- Motion animations on the public landing page.
- Profile dropdown (name, image, Dashboard, Profile Settings, Logout) with instant navbar updates.
- Branding is **WedPlan** everywhere.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS, ShadCN UI |
| Backend API | Express.js (separate repository) |
| Database | MongoDB Atlas (used by Better Auth and the Express API) |
| Authentication | Better Auth (email/password + Google OAuth + JWT/JWKS plugin) |
| Payment | Stripe Checkout + Stripe Webhooks (handled by the backend) |
| Image Hosting | ImgBB (handled by the backend) |
| Animation | Motion |
| Tooling | ESLint, Prettier, npm |

## 📂 Project Structure

```text
WeddingPlan/
├── app/
│   ├── (auth)/                # Sign in / Sign up
│   ├── account-blocked/       # Blocked account notice
│   ├── api/auth/[...all]/     # Better Auth handler (only route handler)
│   ├── dashboard/
│   │   ├── customer/          # Overview, My Bookings, Settings
│   │   ├── vendor/            # Overview, Services, Bookings, Subscription, Settings
│   │   └── admin/             # Overview, Users, Services, Transactions, Settings
│   ├── profile/settings/      # Redirects to role dashboard settings
│   ├── services/              # Browse + service details
│   └── layout.tsx             # Root layout and metadata
├── components/                # UI, auth, dashboard, home, and service components
├── lib/
│   ├── api/                   # Shared HTTP client, server fetch helper, normalizers
│   ├── auth.ts                # Better Auth configuration
│   └── ...                    # Guards, formatting, plan helpers
├── types/                     # Shared TypeScript types
├── public/                    # Static images
└── .env.example               # Environment variable names only
```

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (LTS) and npm
- MongoDB Atlas database (shared with the backend)
- Google OAuth credentials
- Running backend API (see the backend repository README)

### 1. Clone and Install

```bash
git clone YOUR_CLIENT_REPOSITORY_URL
cd WeddingPlan
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in the values. Never commit `.env` or `.env.local`.

**Frontend environment variable names:**

- `BETTER_AUTH_SECRET` — shared Better Auth secret
- `BETTER_AUTH_URL` — public frontend base URL (e.g. `http://localhost:3000`)
- `NEXT_PUBLIC_BETTER_AUTH_URL` — public frontend base URL used by the auth client
- `BETTER_AUTH_MONGO_URI` — MongoDB connection string used by Better Auth
- `GOOGLE_CLIENT_ID` — Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret
- `NEXT_PUBLIC_API_BASE_URL` — Express API base URL (e.g. `http://localhost:8000`)

> `IMGBB_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, and `STRIPE_WEBHOOK_SECRET` belong to the **Express backend** only and must never be exposed in the frontend.

### 3. Run Locally

```bash
npm run dev
```

Open http://localhost:3000.

Make sure the Express backend is running on the URL configured in `NEXT_PUBLIC_API_BASE_URL`.

### Scripts

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript check
npm run build      # Production build
npm run start      # Start production server
```

## 🔐 Authentication & Security

- Sign up is limited to Customer and Vendor roles; `admin` is rejected by the server.
- Passwords require at least 6 characters with one uppercase and one lowercase letter (validated on client and server).
- Better Auth issues JWTs via `/api/auth/token` and exposes JWKS at `/api/auth/jwks`.
- The frontend sends `Authorization: Bearer <token>` to the Express API through one shared API client (`lib/api/client.ts`).
- The Express backend verifies JWTs, loads the user from MongoDB, and rejects missing tokens (401), blocked accounts (403), and forbidden roles (403).
- Role and blocked status are always read from the database by the backend; protected form fields (role, block status, subscription fields) cannot be set by users.
- Server layouts redirect unauthenticated users to Sign In and enforce role-based access for dashboard routes.

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Customer | Discover services, send booking requests, track/cancel own bookings |
| Vendor | Publish services, respond to booking requests, manage subscription |
| Admin | Manage users and services, monitor transactions |

## 🛠️ Promoting an Admin

Admin accounts cannot be created through sign up. Register a normal account first, then promote it in MongoDB:

```js
// MongoDB shell (mongosh)
use weddingPlan
db.user.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

The user must sign out and sign in again after promotion.

## 🌐 Live Demo

**Live Website:** https://wedding-plan-omega-nine.vercel.app/

## 📌 GitHub Repositories

- **Frontend Repository (this repo):** YOUR_CLIENT_REPOSITORY_URL
- **Backend Repository:** YOUR_SERVER_REPOSITORY_URL

## 🧪 Verification

```bash
npm run lint
npm run typecheck
npm run build
```

## 👨‍💻 Developer

Developed as a Full Stack Web Development project.

---

© 2026 WedPlan. All Rights Reserved.
