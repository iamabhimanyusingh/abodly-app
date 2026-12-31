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
│   │   ├── login/page.tsx                  # Split-screen sign in
│   │   ├── register/page.tsx               # Role-switching register (Owner & Tenant tabs)
│   │   ├── forgot-password/page.tsx        # Password reset request (shows dev link when email unset)
│   │   ├── reset-password/page.tsx         # Token-based password reset
│   │   ├── accept-invite/page.tsx          # Staff/tenant invitation acceptance
│   │   ├── vendor-portal/[token]/page.tsx  # Public vendor magic-link portal (active + expired states)
│   │   └── (dashboard)/
│   │       ├── layout.tsx                  # Midnight Ink sidebar, org switcher, mobile drawer, theme toggle
│   │       ├── dashboard/page.tsx          # KPI cards, Recharts analytics, quick actions
│   │       ├── properties/page.tsx         # Properties & Units (KPIs, Grid/Table view, filters, CRUD)
│   │       ├── properties/[id]/page.tsx    # Property detail & unit management
│   │       ├── tenants/page.tsx            # Tenant directory & creation
│   │       ├── leases/page.tsx             # Lease management (auto-syncs unit status on backend)
│   │       ├── maintenance/page.tsx        # Requests, Gemini AI triage, Cloudinary upload, Assign Vendor link
│   │       ├── billing/page.tsx            # Rent & Ledger (Invoices, Payments, Rent Credits, Razorpay)
│   │       ├── vendors/page.tsx            # Vendor directory & creation
│   │       ├── team/page.tsx               # Members & staff invites (copy link, revoke)
│   │       ├── tenant-portal/page.tsx      # Tenant view + Request & Review Rent Credits
│   │       └── settings/page.tsx           # User profile & organization settings
│   ├── components/
│   │   ├── providers/                      # AuthProvider (JWT + activeOrg), ThemeProvider
│   │   ├── shared/                         # AbodlyLogo, ThemeToggle, LandingMobileMenu, PageStates + tests
│   │   └── ui/                             # shadcn/ui components
│   └── lib/
│       ├── api.ts                          # Typed fetch wrapper, silent 401 refresh, upload()
│       ├── schemas.ts                      # Zod schemas & inferred TypeScript types
│       ├── utils.ts                        # cn, formatCurrency, formatDate, extractErrorMessage
│       └── __tests__/                      # Jest unit tests for api, schemas, and utils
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
| `/login` | Public | `POST /auth/login/`, `GET /auth/me/` |
| `/register` | Public | `POST /auth/register/` (Owner) · `POST /auth/invites/accept/` (Tenant w/ code) |
| `/forgot-password` | Public | `POST /auth/forgot-password/` |
| `/reset-password` | Public | `POST /auth/reset-password/` |
| `/accept-invite` | Public | `GET/POST /auth/invites/accept/` |
| `/vendor-portal/[token]` | Public (Token) | `GET/PATCH /vendor-portal/{token}/` (returns expired UI on `410`) |
| `/dashboard` | JWT + Org | `GET /dashboard/summary/` |
| `/properties` | JWT + Org | `GET/POST/PATCH /properties/`, `GET/POST/PATCH /units/` |
| `/properties/[id]` | JWT + Org | `GET /properties/{id}/`, `GET/POST /units/?property_id=` |
| `/tenants` | JWT + Org | `GET/POST /tenants/` |
| `/leases` | JWT + Org | `GET/POST /leases/` |
| `/maintenance` | JWT + Org | `GET/POST /maintenance-requests/`, `POST /maintenance-requests/triage/`, `POST /uploads/`, `POST /maintenance-requests/{id}/assign-vendor/` |
| `/billing` | JWT + Org | `GET/POST /invoices/`, `GET /payments/`, `POST /invoices/{id}/create-order/`, `GET /rent-credits/`, `POST /rent-credits/{id}/review/` |
| `/vendors` | JWT + Org | `GET/POST /vendors/` |
| `/team` | JWT + Org | `GET /auth/members/`, `GET/POST /auth/invites/`, `POST /auth/invites/{id}/revoke/` |
| `/tenant-portal` | JWT + Org | `GET /leases/`, `GET /invoices/`, `GET/POST /rent-credits/`, `POST /rent-credits/{id}/review/` |
| `/settings` | JWT + Org | `PATCH /auth/me/`, `PATCH /auth/organization/` |
| `/unauthorized` | Public | 403 access restricted page |

---

## Testing & CI/CD

### Jest Test Suites

- `src/lib/__tests__/api.test.ts` — Auth & `X-Organization-ID` header injection, `401` token refresh & retry, unauthorized callback
- `src/lib/__tests__/schemas.test.ts` — Zod validation for auth, properties, maintenance, billing, vendors, rent credits, and dashboard summary
- `src/lib/__tests__/utils.test.ts` — `cn`, `formatCurrency`, `formatDate`, `extractErrorMessage`
- `src/components/shared/__tests__/abodly-logo.test.tsx` — Light/dark/adaptive logos and links
- `src/components/shared/__tests__/theme-toggle.test.tsx` — Theme switching
- `src/components/shared/__tests__/page-states.test.tsx` — `PageHeader`, `LoadingState`, `EmptyState`, `ErrorState` retry callback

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
