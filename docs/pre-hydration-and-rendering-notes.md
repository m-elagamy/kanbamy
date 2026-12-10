# Pre-Hydration Hints & Rendering Architecture Notes

**Date:** 2026-12-10  
**Scope:** Landing page (`/`), workspace shell, dashboard overview (`/dashboard`), and workspace tasks (`/dashboard/tasks`).

---

## 1. Landing Page (`/`): Static Edge vs. PPR + Server Auth

### Decision
Keep `/` **100% Static** on the CDN and excluded from `clerkMiddleware` in `src/proxy.ts`, paired with a pre-hydration blocking inline script (`src/components/layout/auth-hint-script.tsx`) and CSS toggling (`src/app/globals.css`).

### Why Not PPR + Server Auth on `/`?
- Calling `auth()` on `/` requires removing the `/` exclusion from `src/proxy.ts`, which would trigger middleware and serverless function invocations on every landing page hit (including bots and unauthenticated visitors).
- Rendering `UserAvatar` on the server would also require either `currentUser()` (an extra external Clerk API round-trip) or custom session claims.
- Keeping `/` static preserves zero compute cost on the edge (`~71–105ms` document response observed in DevTools) while eliminating client auth/skeleton flicker.

### Trade-Offs Accepted
- Relies on Clerk's `__client_uat` cookie as a non-security **UI hint** (gracefully degrades to guest buttons if missing or changed).
- Both guest and signed-in slots are rendered in the initial HTML before `isLoaded` resolves (~1 kB HTML overhead) and toggled via `display: none` / `display: contents` to prevent React hydration mismatches.

---

## 2. Pre-Hydration Blocking Inline Script Pattern

### How It Works
1. **Synchronous `<head>` scripts** (`AuthHintScript` and `WorkspaceRouteScript` in `src/app/layout.tsx`) read browser-only state (`document.cookie`, `window.location.pathname`, `localStorage`) and set `data-*` attributes on `<html>` before first paint.
2. **End-of-`<body>` script** (`SidebarStateScript` in `src/app/layout.tsx`) runs after `{children}` so DOM queries (`[data-slot="sidebar"]`, active sidebar links) find the rendered sidebar elements before paint.
3. **CSS rules** in `src/app/globals.css` (under `Pre-hydration Blocking Inline Script Hints`) toggle visibility before paint without altering React's initial DOM structure.
4. **Client navigation sync** (`BoardsList`, `TasksSkeletonHintSync`, `AttentionSkeletonHintSync`) updates both storage (`cookie` / `localStorage`) and `document.documentElement.dataset.*` so client-side navigations stay in sync without a full reload.

### Why `<head>` / `RootLayout` Instead of Nested Layouts?
- Only `RootLayout` renders `<head>`, and `RootLayout` does not re-render on client-side navigations.
- Rendering `<script>` inside client-navigated layouts (e.g. `WorkspaceShell`) triggers React 19's warning: *"Encountered a script tag while rendering React component."*

### Measured Results & Baseline Comparison (Chrome DevTools)
- **Static `/` (`kanbamy.com`, `Doc`):** `71–105 ms` (`~20.6–21.9 kB`), zero middleware/serverless compute.
- **Authenticated `/dashboard` (`Doc`, PPR + `clerkMiddleware` + `use cache`):** `159–230 ms` warm (`684 ms–1.06 s` on cold start/cache miss).
- **Clerk client scripts on Slow 4G:** `~1.85–3.48 s` (`clerk.browser.js` / `ui.browser.js`), which previously kept landing page CTAs as skeletons until loaded.
- **Blocking inline script cost (`performance.measure`):**
  - `kanbamy:auth-hint`: `0.5 ms`
  - `kanbamy:workspace-route`: `0–0.4 ms`
- **Perceived UX:** Guests see clickable CTAs and signed-in users see `Go to dashboard` at **`0 ms`** with zero auth/skeleton flicker and near-zero CLS.

---

## 3. Workspace Layout Shift (CLS) & Skeleton Parity Fixes

- **Breadcrumb & Copy Link (`WorkspaceRouteScript` + `globals.css`):**
  - `DashboardBreadcrumbFallback` (`src/components/layout/dashboard-breadcrumb.tsx`) shows `Dashboard > [Skeleton]` on board routes and `Dashboard > Tasks` / `Dashboard > Boards` immediately.
  - `CopyBoardLinkFallback` (`src/components/layout/copy-board-link.tsx`) reserves/shows the copy button immediately on board routes without flashing on non-board routes.
- **Sidebar & Overview Board Counts:**
  - `BoardsList` (`src/components/layout/sidebar/boards-list.tsx`) persists `sidebar_boards_count` (`0..6` cookie) so `BoardsSkeleton` and `OverviewBoardsCardsSkeleton` render the matching number of skeletons and `SidebarActionsFallback` stays pinned.
- **Tasks Page (`/dashboard/tasks`):**
  - `TasksSkeletonHintSync` stores visible row count (`1..20`) per `pathname + search` in `localStorage` (zero HTTP header overhead).
  - `TasksPageLoading` (`src/features/task/components/tasks-page-loading.tsx`) reuses `TasksPageShell` so the page header stays static across `loading.tsx` and PPR boundaries.
  - `TasksContentSkeleton` matches `TasksFilterNav` (`min-w-6` count badges, real filter labels), `TasksSearch`, `TasksSortControl` (`size-4` icon matching `SelectTrigger`), `ArrowUpRight` right-side spacer, and centered `Pagination`.
- **Dashboard Overview (`/dashboard`):**
  - `AttentionSkeletonHintSync` stores `Needs attention` item count (`0..3`) in `localStorage`; `NeedsAttentionItemsSkeleton` renders a matching empty-state skeleton when `0` and wraps both modes in a single root `<div>` so Tailwind's `space-y-4` (`:not(:last-child)`) does not add an extra `16px` bottom margin.

---

## 4. Server Components & Bundle Checks

- **Converted to Server Components:**
  - `src/components/landing/cta.tsx` (replaced `motion/react` fade/hover wrappers with CSS `@keyframes cta-grid-pulse` and Tailwind hover/active transforms).
  - `src/components/layout/workspace-shell.tsx` (no hooks or browser APIs used directly).
- **Bundle Inspection (`pnpm next analyze`):**
  - Verified `/` client bundle has no leaked server/dashboard modules (Prisma, DnD Kit, markdown, AI).

---

## 5. Optimizations Tested & Intentionally Rejected

- **Clerk `<link rel="preconnect">` in `RootLayout`:** Tested on Slow 4G cold Incognito loads and removed because `@clerk/nextjs` already emits `<script src="...clerk.browser.js">` and `<link rel="preload" href="...ui.browser.js">` in the initial HTML; no measurable gain justified the extra helper.
- **`LazyMotion` (`domAnimation`) on `/`:** Checked all landing `motion/react` usages and found `HowItWorks` uses `layoutId="how-it-works-active-step"` (which requires `domMax` / `projection`), making savings too small (~3 kB gzipped) to justify refactoring 10+ files.
