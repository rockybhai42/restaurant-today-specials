# Today's Special Management System — Project Overview

A full-stack system with three applications: a public **Customer Website**, an authenticated **Manager Dashboard**, and a shared **Backend API** (Node.js + Express + MariaDB).

## What's been built (Phases 0–10)

| Phase | Scope |
|---|---|
| 0 | Repo scaffolding — `server/`, `manager-dashboard/`, `customer-website/`, `database/`, dependencies installed |
| 1 | Backend core (Express app, env config, MariaDB connection pool, centralized error handling) + database schema and manager seed script |
| 2–3 | JWT + bcrypt manager authentication (`/api/auth/login`, `/api/auth/me`) |
| 4 | Specials CRUD REST API (public + admin endpoints, search, filter, pagination) |
| 5 | Media uploads (Multer) — image/video validation, storage, cleanup on replace/delete |
| 6 | Hardening — malformed-JSON handling, login rate limiting |
| 7–8 | **Manager Dashboard** — auth flow, full specials management UI |
| 9 | **Customer Website** — public specials display |
| 10 | Cross-app integration testing |

Every phase was verified against the real database and, for the frontends, in an actual browser (not just unit-level checks) — including a full integration pass proving that create/edit/deactivate/delete actions in the dashboard are correctly reflected on the customer site.

Backend details (API routes, database schema, auth design) are summarized above; the rest of this document focuses on the **frontend**, as requested.

---

## Frontend Architecture

Two independent React + Vite applications, both plain JavaScript (no TypeScript) with **plain CSS** (no CSS framework), sharing the same conventions:

- Functional components + hooks only
- `fetch`-based API layer (no axios)
- CSS custom properties for theming (`--text`, `--bg`, `--border`, `--accent`, `--text-h`, etc.), including light/dark mode support inherited from the Vite template's `index.css`
- Each component/page owns its own `.css` file (colocated, not a global stylesheet)
- No shared code between the two apps — each has its own `api/` layer, even though the shapes are similar, since they hit different endpoint subsets (public-only vs. admin+public) and only the dashboard needs auth

### Environment configuration

Both apps read `VITE_API_BASE_URL` from `.env` (e.g. `http://localhost:5000/api`), never hardcoded.

---

## Manager Dashboard (`manager-dashboard/`)

Authenticated app for managing specials. Uses `react-router-dom` for routing (the only frontend dependency added beyond the Vite template).

### Routing (`src/App.jsx`)

| Route | Access | Renders |
|---|---|---|
| `/login` | Public | `LoginPage` |
| `/` | Protected | `SpecialsListPage` |
| `/specials/new` | Protected | `SpecialEditPage` (create mode) |
| `/specials/:id/edit` | Protected | `SpecialEditPage` (edit mode) |

All protected routes are wrapped in `ProtectedRoute`, which redirects to `/login` if there's no authenticated manager, and renders nothing while the initial session-restore check is in flight (avoids a login-page flash for users who are already logged in).

### Auth layer

- **`src/context/AuthContext.jsx`** — React Context holding the authenticated `manager` object, `isLoading` (session-restore state), and `login()`/`logout()`. On mount, if a token is already in `localStorage`, it's validated against `GET /api/auth/me` so a page refresh doesn't force a fresh login.
- **`src/api/authApi.js`** — `login(email, password)`, `fetchCurrentManager()`.
- **`src/api/httpClient.js`** — shared fetch wrapper: attaches the stored JWT as `Authorization: Bearer <token>`, sets `Content-Type: application/json` for JSON bodies, and **deliberately omits Content-Type for `FormData` bodies** so the browser sets the correct multipart boundary itself (this matters for the media upload forms). Throws a plain `Error` with the server's message on any non-2xx response, so every caller can use one `catch` shape. Also exports `getMediaUrl(mediaPath)`, which derives the file-serving origin from `VITE_API_BASE_URL` (strips the `/api` suffix) since uploaded files are served from the API's root, not under `/api`.
- **`src/components/ProtectedRoute/ProtectedRoute.jsx`** — route guard described above.

### Pages

- **`src/pages/LoginPage/`** — email/password form, shows the server's error message inline on failure (e.g. "Invalid email or password."), redirects to `/` on success.
- **`src/pages/SpecialsListPage/`** — the main dashboard view:
  - Fetches from `GET /api/specials/admin` with `search`, `is_active`, and `page` query params
  - Free-text search box (`SpecialsListPage.jsx`) is deliberately **not** wired to fire a request on every keystroke — it only applies on form submit, into a separate `appliedSearch` state, to avoid hammering the API while typing
  - Status filter dropdown (All / Active / Inactive) applies immediately on change
  - Renders `SpecialTable` + `Pagination`
  - Status toggle and delete actions call the API directly from this page and reload the list on success
- **`src/pages/SpecialEditPage/`** — a single page that handles **both** create and edit, with mode derived from whether `:id` is present in the route (avoids maintaining two near-identical forms). In edit mode, it fetches the existing special via `GET /api/specials/admin/:id` first and passes its values into `SpecialForm` as `initialValues`.

### Components

- **`src/components/SpecialTable/`** — renders the specials list as a table: thumbnail (image or muted `<video>`), title, dish name, formatted price, a clickable status pill (Active/Inactive, toggles on click), and Edit/Delete actions. Shows "No specials found." when the list is empty.
- **`src/components/Pagination/`** — simple Previous/Next controls with a "Page X of Y" label; renders nothing when there's only one page.
- **`src/components/SpecialForm/`** — the shared create/edit form (title, dish name, price, description, optional media file). Builds a `FormData` object on submit (not JSON) since the media file has to travel in the same request as the text fields. If editing a special that already has media, shows a "Current file: view" link so the manager knows something's already attached, without forcing a re-upload.

---

## Customer Website (`customer-website/`)

Public, read-only, single-page site — no routing library, no auth code at all (by design: the public app should carry zero authentication logic or attack surface).

### Structure

- **`src/App.jsx`** — renders `HomePage` directly; nothing else.
- **`src/api/httpClient.js`** — a minimal fetch wrapper (no auth header, ever) plus the same `getMediaUrl()` helper as the dashboard.
- **`src/api/specialsApi.js`** — `fetchPublicSpecials(params)` against `GET /api/specials` (which the backend already restricts to `is_active = 1` — the frontend doesn't need its own filtering logic).
- **`src/pages/HomePage/`** — fetches once on mount with a generous `limit: 50` (the backend's max) and no pagination UI. This was a deliberate scope call: the original spec lists search/filter/pagination only under "Manager can…", not "Customers can…", so the public page stays intentionally simple — just today's active specials, no controls.
- **`src/components/SpecialGrid/`** — responsive CSS Grid (`repeat(auto-fill, minmax(260px, 1fr))`), collapses to a single column on narrow viewports automatically (no manual breakpoints needed). Shows "No specials available right now. Check back soon!" when empty.
- **`src/components/SpecialCard/`** — one special per card: media (image, or `<video>` with `autoplay muted loop controls` for food videos), title, dish name, description (if present), and price.

---

## Verification performed

- Both apps build cleanly via `npm run build` (Vite/Rollup) with zero errors at every phase.
- Every feature was driven in a real headless-Chromium browser (Playwright, since `chromium-cli` wasn't available in this environment) — not just curl against the API — including:
  - Full login → session-restore-on-refresh → logout flow
  - Create (with image upload) → search → filter → status toggle → edit (including media replacement) → delete, all via the actual UI
  - A cross-app integration pass: creating/editing/deactivating/deleting a special in the dashboard and confirming each change is correctly reflected (or correctly hidden) on the customer site
  - Responsive layout checked at both desktop (1280px) and mobile (390px) viewports
- Zero browser console errors across all test runs (aside from an intentionally-triggered 401 during a deliberate wrong-password test).

## Not yet done

**Phase 11 — deployment prep**: production environment configuration, build scripts, and deployment notes for all three apps. Local UI/styling review (this step) comes first, by request.
