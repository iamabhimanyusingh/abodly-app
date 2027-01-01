# Abodly Web App (`abodly-app`)

Modern, multi-tenant property, tenant, and maintenance management frontend built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui (Radix UI)**, and **Zod**.

Wired directly to the [`abodly-api`](../abodly-api) Django + DRF backend with strict per-organization isolation (`Authorization: Bearer` + `X-Organization-ID`), automatic JWT refresh, light/dark themes, and mobile-responsive layouts across every screen.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling & UI:** Tailwind CSS v4, Radix UI primitives (`dialog`, `dropdown-menu`, `select`, `tabs`, `label`, `slot`), `lucide-react`, `next-themes`
- **Design System:**
  - **Fonts:** Red Hat Display (headings), Commissioner (body/UI), Spline Sans Mono (tabular financial figures & IDs)
  - **Palette:** Electric Cobalt `#1D4ED8` (dark `#3B82F6`), Vibrant Coral `#EA580C`, Midnight Ink `#0B1120`
  - **Themes:** Full light mode, dark mode, and mobile-first responsive views
- **Validation & Data:** Zod 4, typed `fetch` API client with silent `401` JWT refresh & retry
- **Charts & Payments:** Recharts, Razorpay `checkout.js` (dynamic loader with order fallback)
- **Testing & CI:** Jest (`next/jest`), React Testing Library, ESLint, GitHub Actions

---

## Project Structure

```text
abodly-app/
├── .github/
│   └── workflows/
│       └── ci.yml                          # ESLint + TypeScript + Jest CI workflow
├── public/
│   └── brand/                              # Abodly SVG logos (light, dark, icon)
├── src/
│   ├── app/
│   │   ├── page.tsx                        # Public landing page (10-section refined design)
│   │   ├── not-found.tsx                   # 404 page
│   │   ├── unauthorized/page.tsx           # 403 page
│   │   ├── login/page.tsx                  # Split-screen sign in (role-based redirect)
│   │   ├── register/page.tsx               # Role-switching register (Owner & Tenant tabs, PasswordChecklist)
│   │   ├── tenant-signup/page.tsx          # Dedicated tenant signup with invite code & PasswordChecklist
│   │   ├── forgot-password/page.tsx        # Password reset request (shows dev link when email unset)
│   │   ├── reset-password/page.tsx         # Token-based password reset
│   │   ├── accept-invite/page.tsx          # Staff/tenant invitation acceptance
│   │   ├── terms/page.tsx                  # Public Terms of Service
│   │   ├── privacy/page.tsx                # Public Privacy Policy
│   │   ├── vendor-portal/[token]/page.tsx  # Public vendor magic-link portal (active + expired states)
│   │   └── (dashboard)/
│   │       ├── layout.tsx                  # Server wrapper for DashboardShell
│   │       ├── dashboard-shell.tsx         # Role-filtered sidebar, org switcher, mobile drawer, route guards
│   │       ├── dashboard/page.tsx          # KPI cards, Recharts analytics, quick actions
│   │       ├── properties/page.tsx         # Properties & Units (KPIs, Grid/Table view, filters, CRUD)
│   │       ├── properties/[id]/page.tsx    # Property detail & unit management
│   │       ├── tenants/page.tsx            # Tenant directory & creation
│   │       ├── leases/page.tsx             # Lease management (auto-syncs unit status on backend)
│   │       ├── maintenance/page.tsx        # Requests, Gemini AI triage, Cloudinary upload, Assign Vendor link
│   │       ├── billing/page.tsx            # Rent & Ledger (Invoices, Payments, Rent Credits review)
│   │       ├── vendors/page.tsx            # Vendor directory & creation
│   │       ├── team/page.tsx               # Team members (admin/staff/owner) & invites (copy link, revoke)
│   │       ├── tenant-portal/page.tsx      # Tenant portal (Leases, Invoices, Pay via Razorpay, Report Issue, Credits)
│   │       └── settings/page.tsx           # User profile, org settings (owner/admin), & Delete Account
│   ├── components/
│   │   ├── providers/                      # AuthProvider (JWT, activeOrg, activeRole), ThemeProvider
│   │   ├── shared/                         # AbodlyLogo, ThemeToggle, PasswordChecklist, FormField, KpiCard, StatusBadge, ToastProvider, PageStates
│   │   └── ui/                             # shadcn/ui primitives (accessible Label, inset-chevron Select, etc.)
│   ├── constants/                          # Per-screen labels, enums, and form defaults
│   └── lib/
│       ├── api.ts                          # Typed fetch wrapper, silent 401 refresh, X-Organization-ID scoping
│       ├── razorpay.ts                     # Shared Razorpay checkout.js dynamic script loader
│       ├── schemas.ts                      # Zod schemas (including strongPasswordSchema) & TypeScript types
│       └── utils.ts                        # cn, formatCurrency, formatDate, extractErrorMessage
├── .env.local.example
├── jest.config.ts
├── jest.setup.ts
└── package.json
```

---

## Environment Variables

Copy `.env.local.example` to `.env.local`:

| Variable | Example | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `http://127.0.0.1:8000/api/v1` | Base URL of the `abodly-api` backend (local Django or Render `https://<service>.onrender.com/api/v1`) |

> **Important:** Ensure the backend's `CORS_ALLOWED_ORIGINS` includes your frontend origin (e.g., `http://localhost:3000` locally, or `https://your-app.vercel.app` in production) with no trailing slash.

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local

# 3. Start development server
npm run dev
```

Open `http://localhost:3000`.

> **Windows PowerShell tip:** If execution policy blocks `.ps1` shims (`npm.ps1`, `npx.ps1`), use `npm.cmd` and `npx.cmd`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run TypeScript type check |
| `npm test` | Run Jest unit & component tests |
| `npm run test:watch` | Run Jest in watch mode |

---

## Routes & API Integration

| Route | Auth | Backend Endpoints |
| --- | --- | --- |
| `/` | Public | — |
| `/login` | Public | `POST /auth/login/`, `GET /auth/me/` (role-based redirect) |
| `/register` | Public | `POST /auth/register/` (`role`: `owner` or `tenant`) · `POST /auth/invites/accept/` |
| `/tenant-signup` | Public | `POST /auth/invites/accept/` or `POST /auth/register/` (`role: "tenant"`) |
| `/terms` · `/privacy` | Public | Legal pages (linked from `/register`) |
| `/forgot-password` | Public | `POST /auth/forgot-password/` |
| `/reset-password` | Public | `POST /auth/reset-password/` |
| `/accept-invite` | Public | `GET/POST /auth/invites/accept/` |
| `/vendor-portal/[token]` | Public (Token) | `GET/PATCH /vendor-portal/{token}/` (returns expired UI on `410`) |
| `/dashboard` | `owner`/`admin`/`staff` | `GET /dashboard/summary/` |
| `/properties` | `owner`/`admin`/`staff` | `GET/POST/PATCH /properties/`, `GET/POST/PATCH /units/` |
| `/properties/[id]` | `owner`/`admin`/`staff` | `GET /properties/{id}/`, `GET/POST /units/?property_id=` |
| `/tenants` | `owner`/`admin`/`staff` | `GET/POST /tenants/` |
| `/leases` | `owner`/`admin`/`staff` | `GET/POST /leases/` |
| `/maintenance` | `owner`/`admin`/`staff` | `GET/POST /maintenance-requests/`, `POST /maintenance-requests/triage/`, `POST /uploads/`, `POST /maintenance-requests/{id}/assign-vendor/` |
| `/billing` | `owner`/`admin` | `GET/POST /invoices/`, `GET /payments/`, `GET /rent-credits/`, `POST /rent-credits/{id}/review/` |
| `/vendors` | `owner`/`admin`/`staff` | `GET/POST /vendors/` |
| `/team` | `owner`/`admin` | `GET /auth/members/` (team roles only), `GET/POST /auth/invites/`, `POST /auth/invites/{id}/revoke/` |
| `/tenant-portal` | `tenant` only | `GET /leases/`, `GET /invoices/`, `POST /invoices/{id}/create-order/` (Pay via Razorpay), `GET/POST /maintenance-requests/` (+ uploads & AI triage), `GET/POST /rent-credits/` |
| `/settings` | JWT + Org | `PATCH/DELETE /auth/me/`, `PATCH /auth/organization/` (`owner`/`admin` only) |
| `/unauthorized` | Public | Role-aware 403 access restricted page with return/sign-out actions |

---

## Testing & CI/CD

### Jest Test Suites

All **58** test files use **flat 1-to-1 co-location** directly next to their source file (no `__tests__/` folders) — covering every page (including `/terms`, `/privacy`, `/tenant-signup`, `/tenant-portal`, `/team`, `/settings`), layout, provider, shared component, UI primitive, constants file, and lib helper (`api.test.ts`, `razorpay.test.ts`, `schemas.test.ts`, `utils.test.ts`).

### GitHub Actions CI

`.github/workflows/ci.yml` runs on every `push` and `pull_request` to `main` (Node 22):

1. `npm ci --legacy-peer-deps`
2. `npm run lint`
3. `npx tsc --noEmit`
4. `npm test`

> CI keeps `NEXT_PUBLIC_API_BASE_URL` as `http://127.0.0.1:8000/api/v1` because Jest mocks `fetch` and never hits a live backend.

---

## Deployment (Vercel / Render / Netlify)

1. Import the `abodly-app` repository into your hosting provider.
2. Set the environment variable:
   ```text
   NEXT_PUBLIC_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1
   ```
3. Deploy — then add your deployed frontend URL to `CORS_ALLOWED_ORIGINS` on your Render `abodly-api` service (and redeploy the API if needed).
