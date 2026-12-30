# PatientCare Frontend

Next.js App Router frontend for the PatientCare Healthcare Appointment Platform. It serves public doctor discovery, authentication, patient appointment/payment flows, the AI health assistant, operator slot management, and the administrator dashboard.

This documentation describes the current source code in this directory. It is the frontend-specific companion to the root [README](../README.md) and the [backend README](../Backend/README.md). Older design notes in [`../documentation/`](../documentation/) may describe planned UI or outdated configuration; the source and these READMEs are authoritative for current behavior.

## Stack

- Next.js `16.5.3` (App Router, TypeScript, Turbopack with Tailwind CSS 4 loader)
- React `19.3.1`
- Tailwind CSS `4.3.3`, shadcn/Base UI components, `tw-animate-css`
- TanStack Query `5` for server state
- BetterAuth React client (`better-auth` `1.7`) for email/password and Google sign-in/session
- React Hook Form + Zod for forms, Sonner for toasts
- Recharts for admin charts, Framer Motion for motion, Embla Carousel, date-fns, lucide-react

`next.config.ts` enables `cacheComponents` and `partialPrefetching`, allows remote images from any `https` hostname plus `http://localhost:5000`, and configures the Tailwind Turbopack CSS loader.

## Structure

```text
frontend/
├── src/
│   ├── app/                 # App Router pages/layouts (see route map below)
│   ├── components/          # Feature and UI components (auth, doctors, appointments, payments, operator, admin, ai-assistant, layout, shared, ui, sections)
│   ├── config/              # siteConfig, main/footer navigation links, health disclaimer
│   ├── hooks/               # TanStack Query hooks and client UI hooks
│   ├── lib/                 # API/auth clients, validation, formatters, role/gate helpers
│   ├── services/            # Typed API service functions
│   └── types/               # TypeScript domain/API types
├── .env.example
├── next.config.ts
├── package.json
└── README.md
```

## Setup and running

### Prerequisites

- Node.js and npm (the backend requires Node `>=20`).
- The PatientCare backend running and reachable, with MongoDB and any optional services configured as needed. See [Backend/README.md](../Backend/README.md).

### Install and configure

1. Install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Create `frontend/.env.local` (or `.env`) from `.env.example`:

   ```bash
   BACKEND_ORIGIN=http://localhost:5000
   ```

   `BACKEND_ORIGIN` is the server-only backend origin used by the Next.js proxy route handlers. Browser auth and REST requests use same-origin `/api/auth/*` and `/api/v1/*` paths, and never need the backend origin in client code.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server from the build |
| `npm run lint` | Run ESLint |

There is no frontend test framework or test script configured.

## Environment variables

| Variable | Required | Purpose / default |
| --- | --- | --- |
| `BACKEND_ORIGIN` | Yes | Server-only backend origin used by the Next.js route handlers that proxy `/api/auth/*` and `/api/v1/*`. Must be an HTTP(S) origin without a path. Not exposed to browser code. |

Only `NEXT_PUBLIC_*` values are exposed to browser code. Never place `MONGODB_URI`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`, AWS secret keys, or other backend secrets in frontend environment files. The same-origin proxy forwards session cookies and auth headers without exposing backend credentials to the browser.

## API client, authentication, and data fetching

### REST client

`src/lib/api-client.ts` provides `apiFetch`:

- Calls same-origin `/api/v1` paths served by the Next.js proxy Route Handler.
- Sends JSON bodies with `Accept: application/json` and `credentials: "include"` so the first-party BetterAuth session cookie is included.
- Defaults to a 10-second timeout; timeouts throw `ApiError` with status `408`, network failures status `0`, and non-2xx responses use the backend's `message` when present.
- AI chat uses a 60-second timeout.

`src/services/*.ts` wrap the REST endpoints for departments, doctors, slots, appointments, payments, AI, and admin operations; `src/hooks/*.ts` expose TanStack Query queries/mutations around those services.

### Auth client and session

`src/lib/auth-client.ts` creates the BetterAuth React client with the current frontend origin as `baseURL`, `basePath: "/api/auth"`, and `credentials: "include"`. The Next.js Route Handler at `/api/auth/*` proxies requests to `BACKEND_ORIGIN`. It infers the custom user fields `role`, `status`, `phone`, and `bio` (role/status are read-only from public input). The header uses `authClient.useSession()` to show account state and sign-out.

- Login uses BetterAuth email/password and Google sign-in. Inactive/suspended accounts are signed out and refused by the login form. Already signed-in users see a notice instead of the form.
- Registration creates a normal `USER` / `ACTIVE` account; no role selection is exposed.
- Post-login redirects use `getSafeRedirectPath`, which accepts only internal relative paths and falls back to `/` (blocking external/protocol-relative URLs and auth-loop paths).

### RoleGate

`src/components/auth/role-gate.tsx` is the client-side guard used on protected areas. The backend remains the source of truth for every API request.

- **Session loading:** shows an accessible loading skeleton.
- **Unauthenticated:** redirects to `/login?redirect=<current internal path>`.
- **Inactive/suspended account:** shows an "Account unavailable" message.
- **Wrong role:** shows a role-required message and a link to that role's home (`USER` → `/appointments`, `OPERATOR` → `/operator/slots`, `ADMIN` → `/admin`).
- **Allowed, active role:** renders the page.

### Providers and layout

`src/app/layout.tsx` configures Geist/Geist Mono fonts, metadata/Open Graph from `src/config/site.ts`, a skip-to-content link, the shared `Header` and `Footer`, and `AppProviders`. `AppProviders` sets TanStack Query defaults (`staleTime: 60_000`, `retry: 1`, `refetchOnWindowFocus: false`) and mounts the Sonner `Toaster` at the top-right.

`src/config/site.ts` currently sets `siteConfig.url` to `http://localhost:3000`; update it for a production domain so metadata/Open Graph URLs are correct.

## Route and feature map

### Public routes

| Route | Guard | Behavior |
| --- | --- | --- |
| `/` | None | Landing page: hero, active departments, featured verified doctors, how-it-works, trust, and CTA sections. |
| `/doctors` | None | Doctor directory with URL-synced search, department, min/max consultation fee, city, sort (`fee_asc`, `fee_desc`, `rating`, `experience`, `newest`), and pagination. Displays loading skeletons, empty states, and error/retry states. |
| `/doctors/[doctorId]` | None (booking requires sign-in) | Approved/active doctor profile with qualifications, experience, fee, location, consultation modes, and future available slots. Patients can pick a slot and book through the booking review panel; booking prompts sign-in via `/login?redirect=...` when needed. |
| `/login` | Redirects via signed-in notice | Email/password login and Google sign-in, inline validation from Zod schemas, error mapping, and safe redirect handling. |
| `/register` | Redirects via signed-in notice | Account registration form with validation and Google sign-up option. |
| `/ai-assistant` | `RoleGate allowedRole="USER"` | AI Health Assistant chat page. |

### Patient (`USER`) routes

| Route | Guard | Behavior |
| --- | --- | --- |
| `/appointments` | `RoleGate` `USER` | Appointment management with tabs for pending-payment, upcoming, history, and all appointments; status filtering, URL-synced pagination, and links to appointment details. |
| `/appointments/[appointmentId]` | `RoleGate` `USER` | Appointment details, status badge, hold-expiry countdown, payment/checkout entry point, and cancellation for eligible pending reservations. |
| `/payments` | `RoleGate` `USER` | Payment history showing attempts, backend-verified payment states, and recorded refunds/amounts. |
| `/payment/success` | `RoleGate` `USER` | Stripe Checkout return page. Reads `session_id`/checkout context and polls payment and appointment data (about every 4 seconds) until the backend-verified payment/appointment state is reflected. Distinguishes confirmed, paid-awaiting-confirmation, pending, failed, refunded, and unknown outcomes. |
| `/payment/cancel` | `RoleGate` `USER` | Return page after leaving Stripe Checkout, showing payment/appointment status and retry/navigation options. |

### Doctor / Operator (`OPERATOR`) routes

| Route | Guard | Behavior |
| --- | --- | --- |
| `/operator/slots` | `RoleGate` `OPERATOR` inside the slots component | Manage own availability slots: create future slots with start/end date-time, time zone, consultation fee, and consultation mode (`ONLINE` / `IN_PERSON`); edit only future `AVAILABLE` slots and cancel `AVAILABLE` slots; view grouped-by-date lists with available/held/booked/cancelled counts. Held and booked slots cannot be edited or cancelled. |

### Administrator (`ADMIN`) routes

`/admin` uses a shared `RoleGate allowedRole="ADMIN"` in `src/app/admin/layout.tsx` with `AdminShell` navigation: Overview, Users, Doctor Verification, and Departments.

| Route | Behavior |
| --- | --- |
| `/admin` | Platform statistics cards (users, active users, doctors, pending applications, appointments, paid revenue) and Recharts analytics charts from the stats/analytics endpoints (monthly appointment volume, monthly paid revenue, payment-status breakdown), with loading and retry/error states. |
| `/admin/users` | Search/filter/paginate users; change role (`USER`/`OPERATOR`/`ADMIN`) or status (`ACTIVE`/`SUSPENDED`) with a confirmation dialog and optional reason. Shows backend safeguard errors (self-modification, last active admin, operator role requiring approved doctor profile). |
| `/admin/doctors` | Pending doctor application queue with application details and signed verification-document links; approve or reject (reason required) pending applications, with confirmation dialogs and status/error feedback. The detail dialog includes suspend/reactivate controls for approved doctors, but the page loads only pending applications and has no listing path for approved or suspended doctors, so those controls are not reachable through normal UI navigation. |
| `/admin/departments` | List active departments; create and edit department name/slug/description/icon; deactivate departments. Deletion is a soft deactivate (`isActive: false`) and inactive departments are hidden from public listings. Because the department endpoint returns active departments only, inactive departments are not listed after reload and cannot be reactivated in the current UI; reactivation is available only for recently deactivated departments retained in current browser-tab state. |

### AI assistant UI

`/ai-assistant` (wrapped in `RoleGate allowedRole="USER"`) provides a stateless chat experience:

- Prompt suggestions, message composer with validation (required, max 2000 characters), loading state, retry, and clear-conversation action.
- Renders reply text, suggested active department, recommended doctors/slots with links, and the fixed medical disclaimer from the backend.
- Maps backend errors to user-facing states: authentication expiry, rate limit (`429`, 10 requests per 15 minutes per user), Gemini not configured (`503`, `GEMINI_NOT_CONFIGURED`), validation errors, timeouts, and service errors. Non-`ApiError` failures are shown as an "AI response error" service state.
- Uses a 60-second request timeout and `useId()`-based accessible labels/heading IDs.

## Verification and local testing

Run from `frontend/`:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Manual browser checks (requires a configured backend and test data):

1. Public pages: `/`, `/doctors`, a doctor detail page, `/login`, `/register`.
2. Auth and guards: sign up/log in, confirm `USER`/`OPERATOR`/`ADMIN` gating, redirect preservation, wrong-role messages, and suspended-account blocking.
3. Patient flow: select a slot, book it, start Stripe Checkout or abandon checkout, then check `/appointments`, appointment detail hold countdown/cancel, `/payments`, `/payment/success`, `/payment/cancel`, and `/ai-assistant`.
4. Operator flow: sign in as an approved `OPERATOR` and create/edit future slots or cancel `AVAILABLE` slots at `/operator/slots`.
5. Admin flow: `/admin` stats/charts, `/admin/users` role/status changes and safeguards, `/admin/doctors` verification actions, and `/admin/departments` create/edit/deactivate.

No test results or deployment verification are recorded in this repository.

## Deployment notes

No production frontend/backend URLs or credentials are stored in this repository; use placeholders such as `https://<frontend-domain>` and `https://<backend-domain>` in deployment configuration.

1. Deploy `frontend/` to a Next.js-compatible host (for example Vercel or a Node host running `npm run build` then `npm run start`).
2. Set `BACKEND_ORIGIN=https://<backend-domain>` in the frontend deployment's server environment.
3. Use HTTPS for the frontend so first-party production cookies remain `Secure`.
4. Set the backend `FRONTEND_URL` to the exact deployed frontend origin (`https://<frontend-domain>`); CORS, BetterAuth trusted origin, and Stripe success/cancel redirects depend on it. Set `BETTER_AUTH_URL` and the Google OAuth callback to the frontend origin so auth redirects go through the same-origin proxy.
5. Update `siteConfig.url` in `src/config/site.ts` from the localhost value to the production frontend origin.
6. After deployment, verify registration/login in a browser (first-party cookies through the same-origin proxy), doctor catalog and booking, Stripe redirects to `/payment/success` and `/payment/cancel`, payment status updates from verified Stripe webhooks and the synchronous admin refund flow, operator slots, and admin pages.

## Known frontend gaps / limitations

- **No doctor onboarding UI:** there are no pages/components for creating/updating a doctor profile (`GET/POST/PATCH /api/v1/doctors/me`), uploading verification documents, or checking verification status. Those backend endpoints currently require direct API calls or another client.
- **No operator appointments or analytics UI:** backend endpoints exist for the doctor appointment queue/start/complete and operator dashboard/analytics, but the frontend currently only provides `/operator/slots`.
- **No dedicated admin pages for appointments, payments/refunds, or audit logs:** the backend exposes those admin APIs, but the current admin navigation and routes cover only Overview, Users, Doctor Verification, and Departments.
- **Limited admin doctor/department status UI:** `/admin/doctors` lists only pending applications, so the suspend/reactivate controls for approved doctors are unreachable from the page; `/admin/departments` lists only active departments, so inactive departments cannot be listed or reactivated after a reload.
- **No account profile settings page:** the backend supports `GET/PATCH /api/v1/auth/me`, but there is no frontend page for editing profile fields.
- **Footer legal links without routes:** `/privacy` and `/terms` are linked in the footer but no corresponding App Router pages exist.
- **Unused/placeholder external dependencies:** Stripe.js/React Stripe packages are installed, but checkout redirects to Stripe-hosted Checkout; no Stripe Elements form is implemented.
- No live deployment URL, demo credentials, or test results are included in the repository. Create accounts locally and bootstrap an administrator/doctor through the process described in the root and backend READMEs.
