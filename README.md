# 💍 WedPlan — Wedding Planning Platform

**WedPlan** is a full-stack wedding planning platform that connects customers with wedding service providers. Customers can explore wedding services, view vendor details, and submit booking requests. Vendors can manage their services, handle booking requests, and upgrade to a Premium subscription. Admins can manage users, review services, and monitor transactions.

The platform provides a centralized place to discover and manage wedding-related services through dedicated, role-based dashboards for customers, vendors, and administrators.

## ✨ Key Features

### 👰 Customer Features
- Browse available wedding services.
- Search services by name.
- Filter services by category and location.
- Sort services by price.
- View detailed service information.
- Submit wedding service booking requests.
- Track booking request status.
- Cancel pending booking requests.
- Manage personal profile information.
- Access a personalized customer dashboard.

### 🤵 Vendor Features
- Create and manage vendor profiles.
- Add new wedding services.
- Update and delete existing services.
- Manage service approval status.
- View customer booking requests.
- Accept or reject booking requests.
- Manage subscription plans.
- Upgrade to Premium for unlimited service publishing.
- Access a dedicated vendor dashboard.

### 🛡️ Admin Features
- Access the admin dashboard.
- Manage registered users.
- Manage vendors and customers.
- Review and approve or reject services.
- Manage published services.
- View platform transactions.

### 💳 Payment & Subscription
- Stripe Checkout integration.
- Premium subscription for vendors.
- Secure payment verification using Stripe webhooks.
- Transaction records stored in MongoDB.
- Premium access activated after verified payment confirmation.

### 🎨 Additional Features
- Responsive design for desktop, tablet, and mobile.
- Secure authentication with Better Auth.
- Google authentication.
- Role-based access control.
- Image hosting with ImgBB.
- Loading, error, and empty states.
- Toast notifications for user feedback.
- Smooth animations using Framer Motion / Motion.
- Reusable UI components.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS, ShadCN UI / HeroUI |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | Better Auth, Google OAuth |
| Payment | Stripe Checkout, Stripe Webhooks |
| Image Hosting | ImgBB |
| Animation | Framer Motion / Motion |
| Tools | Git, GitHub, VS Code, MongoDB Atlas, Vercel |

## 📂 Project Structure

The project is organized into two separate repositories: frontend and backend.

```text
WedPlan/
├── wedplan-client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── types/
│   ├── .env.local
│   └── package.json
│
└── wedplan-server/
    ├── src/
    │   ├── config/
    │   ├── middleware/
    │   ├── routes/
    │   ├── controllers/
    │   └── utils/
    ├── .env
    └── package.json
```

*Note: This is an illustrative structure. Actual folders may vary depending on the implementation.*

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS version)
- npm
- MongoDB Atlas account
- Stripe account
- ImgBB API key

### 1. Clone the Repositories

**Frontend:**

```bash
git clone YOUR_CLIENT_REPOSITORY_URL
cd your-client-folder
npm install
```

**Backend:**

```bash
git clone YOUR_SERVER_REPOSITORY_URL
cd your-server-folder
npm install
```

### 2. Configure Environment Variables

Create the required environment files in the frontend and backend projects.

**Frontend — `.env.local`**

```env
BETTER_AUTH_URL=
NEXT_PUBLIC_BETTER_AUTH_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_MONGO_URI=
NEXT_PUBLIC_API_BASE_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

**Backend — `.env`**

```env
PORT=8000
MONGODB_URI=
JWT_SECRET=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
IMGBB_API_KEY=
CLIENT_URL=
```

Add or remove variables according to your actual implementation.

**Important:** Never upload `.env` or `.env.local` files containing secret credentials to GitHub.

### 3. Run the Frontend

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### 4. Run the Backend

```bash
npm run dev
```

The backend will run on the configured port, for example:

```text
http://localhost:8000
```

*Make sure to use the actual scripts defined in each project's `package.json`.*

## 🔐 Security

- Authentication and authorization for protected resources.
- Server-side role verification.
- Protected API endpoints.
- Resource ownership verification.
- Environment variables for sensitive credentials.
- Secure Stripe webhook signature verification.
- Premium subscription activation based on verified payment events.
- Input validation and appropriate error responses.

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Customer | Discover services and manage bookings |
| Vendor | Publish services and manage booking requests |
| Admin | Manage users, services, and transactions |

## 🌐 Live Demo

**Live Website:** https://wedding-plan-omega-nine.vercel.app/

## 📌 GitHub Repositories

- **Frontend Repository:** https://github.com/Jib0nHaldar/WeddingPlan
- **Backend Repository:** https://github.com/Jib0nHaldar/WeddingPlan-Server

## 🎯 Project Goal

The goal of WedPlan is to simplify wedding planning by connecting customers with suitable wedding service providers through a user-friendly and secure platform.

It brings service discovery, booking management, vendor subscriptions, and administrative operations together in one application.

## 👨‍💻 Developer

**Developed as a Full Stack Web Development Project.**

---

© 2026 WedPlan. All Rights Reserved.
