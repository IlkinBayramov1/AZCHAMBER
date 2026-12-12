# AZ Chamber — Azerbaijan Chamber of Commerce

Full-stack web platform for **AZ Chamber** (Azerbaijan Chamber of Commerce): public informational website, form submissions, Member Portal, and Admin Console.

## Project Structure

```text
azchamber/
├── front/          # React 19 + TypeScript + Vite 8 frontend
│   ├── public/     # Static assets & SPA redirect configs
│   └── src/
│       ├── api/        # HTTP client & API modules (auth, forms, portal, admin, public)
│       ├── app/        # App router, route definitions, AuthProvider
│       ├── components/ # Shared UI & Block renderer
│       ├── data/       # Image map & static data
│       ├── features/   # Auth, Member Portal, Admin Console
│       ├── hooks/      # Custom React hooks
│       ├── layouts/    # PublicLayout, PortalLayout, AdminLayout
│       ├── locales/    # Localization config (EN / AZ / RU)
│       ├── pages/      # Public pages
│       ├── styles/     # Centralized theme.css, base.css, dashboard.css
│       ├── types/      # TypeScript types
│       └── utils/      # Utility helpers
└── back/           # Node.js + Express + Prisma (MySQL) backend
    ├── config/         # Env validation & Prisma DB client
    ├── core/           # AppError & asyncHandler
    ├── middlewares/    # Auth, RBAC, rate limit, validation, multer upload, error handler
    ├── modules/        # auth, forms, portal, public, admin
    ├── monitoring/     # /api/v1/health endpoint
    ├── prisma/         # MySQL schema (schema.prisma)
    ├── routes/         # API router (/api/v1)
    ├── scripts/        # seed-admin.js
    └── uploads/        # Uploaded submission attachments
```

## Prerequisites

- **Node.js** v20+ (tested on v22.14.0)
- **XAMPP** (or MySQL 8 / MariaDB) running on `localhost:3306`

## Getting Started

### 1. Database & Backend (`back/`)

1. Start **MySQL** in XAMPP Control Panel (port `3306`).
2. Check `back/.env`:
   ```env
   PORT=4000
   NODE_ENV=development
   DATABASE_URL="mysql://root:@localhost:3306/azchamber_db"
   CORS_ORIGIN=http://localhost:5173
   JWT_SECRET=change-this-secret-in-production
   JWT_EXPIRES_IN=7d
   ```
3. Install dependencies, push schema, seed the default admin, and start the API server:
   ```powershell
   cd back
   npm install
   npm run prisma:push
   npm run seed:admin
   npm run dev
   ```
   Backend runs at `http://localhost:4000` (`/api/v1/health`).

### 2. Frontend (`front/`)

In a separate terminal:
```powershell
cd front
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` (with `/api` proxied to `http://localhost:4000`).

## Portals & Access

- **Public Website:** `http://localhost:5173/`
- **Member Login:** `http://localhost:5173/member-portal`
- **Member Registration:** `http://localhost:5173/register`
- **Member Portal:** `http://localhost:5173/portal`
- **Admin Login:** `http://localhost:5173/admin/login`
  - Default seeded admin: `admin@azchamber.az` / `Admin12345!` (change in production or override via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`)
- **Admin Console:** `http://localhost:5173/admin`

## Scripts & Verification

- **Frontend production build:**
  ```powershell
  cd front
  npm run build
  ```
- **Backend HTTP & guard tests:**
  ```powershell
  cd back
  npm test
  ```
