# BizFlow — Smart Business Management Platform

A multi-industry business management platform built with React 19, TypeScript, Vite, and a Node.js + PostgreSQL backend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| State | Zustand v5 with persist middleware |
| Backend | Node.js, Express |
| Database | PostgreSQL (pg) |
| Auth | JWT (stored in localStorage as `bizflow-token`) |

---

## Steps to Install

### Prerequisites

- Node.js 18+
- PostgreSQL 15+ (running on port 5432)

### 1. Clone and install dependencies

```bash
# Frontend
npm install

# Backend
cd server
npm install
```

### 2. Configure the backend environment

Copy the example env file and fill in your values:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bizflow
DB_USER=postgres
DB_PASSWORD=your_password_here
JWT_SECRET=your_jwt_secret_here
SUPER_ADMIN_EMAIL=admin@bizflow.in
SUPER_ADMIN_PASSWORD=Admin@123
```

### 3. Create the database

Open a terminal and run:

```bash
psql -U postgres -c "CREATE DATABASE bizflow;"
```

### 4. Run migrations

```bash
cd server
npm run db:migrate
```

### 5. Seed the database

Creates the super admin account and all demo tenant accounts:

```bash
cd server
npm run db:seed
```

### 6. Start the backend server

```bash
cd server
npm run dev
```

Server runs at `http://localhost:3001`

### 7. Start the frontend

Open a new terminal at the project root:

```bash
npm run dev
```

Frontend runs at `http://localhost:5174`

---

## Login Credentials

| Role | Email | Password |
|---|---|---|
| Super Admin | `admin@bizflow.in` | `admin123` |
| NGO Demo | `demo-ngo@bizflow.in` | `demo123` |
| Spa Demo | `demo-spa@bizflow.in` | `demo123` |
| Dev Co Demo | `demo-devco@bizflow.in` | `demo123` |
| Clinic Demo | `demo-clinic@bizflow.in` | `demo123` |

> All demo accounts use password `demo123`. Click the flask icon (bottom-right of login page) to see the full list.

---

## Project Structure

```
bizflow/
├── src/
│   ├── components/       # Shared UI components (Button, Avatar, etc.)
│   ├── data/             # Static data and admin seed config
│   ├── lib/              # API client, utilities, industry labels
│   ├── pages/            # All page components
│   │   ├── auth/         # Login page
│   │   ├── public/       # Public campaign registration
│   │   └── ...           # All feature pages
│   ├── store/            # Zustand stores (auth, data, platform, team)
│   └── types/            # TypeScript interfaces
├── server/
│   ├── src/
│   │   ├── db/           # Database connection, migrations, seed
│   │   ├── middleware/    # Auth middleware (JWT)
│   │   └── routes/       # Express API routes
│   └── .env              # Backend environment variables
└── README.md
```

---

## Guide

### How the dual-mode (API vs localStorage) works

The app runs in two modes controlled by `isApiMode` in `useDataStore`:

- **API mode** (`isApiMode: true`) — used when a real JWT token is present. All reads and writes go to the Express backend. Activated after a successful API login via `setApiMode(true)` + `loadAll()`.
- **localStorage mode** (`isApiMode: false`) — used when the server is unreachable or for offline fallback. Data is persisted in the browser via Zustand's `persist` middleware.

### Super Admin workflow

1. Log in as `admin@bizflow.in`
2. Go to the **Admin** panel (auto-redirected)
3. Dashboard shows all registered businesses by type with client counts
4. Click a business type → 3-panel view:
   - **Left**: Industry filter + Add Client button
   - **Center**: Searchable client list
   - **Right**: Client detail, module assignment, status control, notifications

### Creating a new client (tenant)

1. Super Admin → Manage Clients → **+ Add Client**
2. Fill in Business Name, Industry, Plan, Owner Email, Password, Expiry Date
3. Select the modules this client can access (Leads is always included by default)
4. Click **Create Client**

The client can then log in with their email and password. Their account starts empty — they enter their own real data.

### Module system

Each tenant has an `allowedModules` array controlling which nav items appear. Modules are assigned by the super admin per tenant. Default modules by industry are defined in `src/data/adminData.ts → getDefaultModules()`.

Available modules: `dashboard`, `leads`, `customers`, `donors`, `appointments`, `events`, `campaigns`, `billing`, `inventory`, `employees`, `tasks`, `analytics`, `team`, `members`, `proposals`, `projects`, `support`, `amc`

### Industry label system

Different industries use different labels for the same concept (e.g. "Customers" → "Beneficiaries" for NGO, "Patients" for Clinic). This is handled by `src/lib/industryLabels.ts → getIndustryLabels(industry)`.

### Leads → Conversion flow

All business types have a **Leads** module. Leads are captured in a 3-column Kanban (Interested / Considering / Not Now). A lead marked "Interested" can be converted:
- NGO → adds as a **Donor**
- All other industries → adds as a **Customer**

### camelCase / snake_case conversion

- API responses (PostgreSQL) use `snake_case` → converted to `camelCase` by `toCamel()` in `src/lib/api.ts`
- Frontend update payloads use `camelCase` → converted to `snake_case` by `toSnake()` in each server route's PATCH handler before the allowed-field filter runs

---

## Common Issues

**"Connection refused" on port 5432**
PostgreSQL is not running. Start it via Windows Services (`postgresql-x64-18`) or `pg_ctl start`.

**"password authentication failed"**
Check `DB_PASSWORD` in `server/.env` matches your PostgreSQL password.

**"database does not exist"**
Run: `psql -U postgres -c "CREATE DATABASE bizflow;"`

**Leads menu missing for a tenant**
The tenant's `allowed_modules` in the DB doesn't include `leads`. Super Admin → select the tenant → Modules → check Leads → Save. Or run:
```sql
UPDATE tenants SET allowed_modules = array_append(allowed_modules, 'leads')
WHERE NOT (allowed_modules @> ARRAY['leads']);
```

**"SuperAdminPage is not exported"**
Ensure the function uses `export function` (not `export default`), matching the named import in `App.tsx`.
