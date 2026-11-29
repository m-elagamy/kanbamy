# Kanbamy — Claude Rules

## Commands
- `pnpm dev` — start dev server
- `pnpm build` — production build (runs `prisma generate && prisma migrate deploy && next build`)
- `pnpm lint` — ESLint
- `pnpm type-check` — type check (runs `next typegen` first)
- `pnpm postinstall` — runs `prisma generate`

## Tech Stack
Next.js 16 (App Router), React 19, TypeScript, Prisma 7 (pg adapter), Clerk, Zustand + Immer, dnd-kit, Zod 4, Tailwind CSS v4, Shadcn UI, Sonner.

## Project Structure
```
src/
  app/          # Next.js App Router routes only (pages, layouts, loading/error boundaries, webhooks)
    (auth)/     # Clerk sign-in/sign-up/forgot-password routes
    dashboard/  # Protected dashboard routes (overview, boards, tasks, [boardId])
    demo/       # Demo workspace routes (enter, overview, tasks, demo board)
    sso-callback/
    welcome/    # First-board onboarding
  features/     # Encapsulated business capabilities (components, hooks, actions, schemas, stores, dal/, lib/, data/, utils/, types)
    ai/         # AI writing improvement & tag suggestions
    auth/       # Auth views, schemas, user record DAL
    board/      # Boards, board directory, board canvas, welcome setup, board DAL & store
    column/     # Columns, column actions, column DAL, column stores & templates
    demo/       # Demo session, demo DAL/workspace, demo UI
    search/     # Global workspace & board command search (Ctrl+K)
    task/       # Tasks, task details/modals, task DAL, task store, DnD handlers
  components/
    ui/         # Pure shadcn/ui & Radix primitives
    shared/     # Shared domain-agnostic workspace composites (pagination, offline-status, tag-badge, tag-selector, modal helpers)
    layout/     # App shell, header, sidebar, footer
    dashboard/  # Shared dashboard overview shell & composition
    landing/    # Marketing landing page sections
  hooks/        # Generic client-side hooks only
  lib/
    db/         # Prisma singleton (server-only)
    auth/       # Authentication, wrappers, and workspace access (server-only)
    cache/      # Cache tags and revalidation helpers (server-only)
    server/     # Prisma error handler (server-only)
    stores/     # Shared loading store
    types/      # Shared global types: ServerActionResult, FormErrors, FormMode
    utils/      # Pure client-safe utility functions & form helpers
    workspace/  # Workspace URL builders
    constants.ts
  providers/    # React context providers (dnd, theme)
```

## Code Style
- Functional components, named exports
- `kebab-case` for files and directories
- `isLoading`, `hasError` for booleans; `handle` prefix for event handlers
- Prefer `interface` over `type`; no enums — use `const` maps
- Use `satisfies` for type validation
- Early returns over nested conditionals

## TypeScript
- Strict mode always on
- Never use Prisma model types directly on the client — map to plain objects
- Shared result type: `ServerActionResult<T>` from `src/lib/types/index.ts`
- Form error type: `FormErrors<T>` from the same file

## Server Actions (`src/features/*/actions/`)
- Always add `"use server"` at top
- Validate input with Zod schema from `src/features/*/schemas/` before anything else
- Verify workspace authorization with `requireWorkspaceAccess` from `src/lib/auth/workspace-access.ts`
- Call DAL functions — never call `db` directly from actions
- Return `ServerActionResult<T>` (from `src/lib/types/`)
- Invalidate cache with `revalidateTag()` / `updateTag()` after mutations
- Never expose internal errors to the client — map to user-friendly messages
- Used for client-triggered mutations and interactive client search/pagination. Server Components should query DAL directly with authenticated user/owner ID rather than calling Server Actions.

## Data Access Layer (`src/features/*/dal/`)
- All DB queries live in feature `dal/` modules — never query Prisma outside DAL modules
- Import `db` from `src/lib/db/` (server-only singleton)
- Add `import "server-only"` to all DAL modules and server-only `lib/`/`services/` modules
- Export pure query functions (`*ForUser(userId/ownerId)`) for direct consumption in Server Components and caching
- Client-callable actions wrap queries with auth helpers (`withUserId`, `withOwnerId`) when needed

## Database / Prisma
- Prisma singleton: `src/lib/db/index.ts` — import `db` from here
- Add `import "server-only"` to any file that imports `db`
- Never import `PrismaClient` directly — always use the singleton
- Handle Prisma errors with `src/lib/server/prisma-error-handler.ts`
- Models: `User`, `Board` (has `slug`), `Column`, `Task`; `Priority` enum (low/medium/high)

## Authentication & Authorization
- Import from `@clerk/nextjs/server` in server code
- Get userId: `const { userId } = await auth()`
- Unauthorized redirect: `unauthorized()` from `next/navigation`
- Workspace access: `requireWorkspaceAccess` in `src/lib/auth/workspace-access.ts` resolves workspace ownership and enforces demo user policy
- Demo users are restricted from creating, updating, or deleting boards, while allowing column and task interactions

## State Management
- **Zustand** (`src/features/*/stores/` and `src/lib/stores/loading.ts`) for client UI state — use Immer middleware for updates
- **Server state** comes from Server Components via DAL, initialized into Zustand in `use-initialize-board.ts`
- **URL state** uses Next.js searchParams
- Prevent unnecessary re-renders: compare with `fast-deep-equal` before updating store
- Stores track `previousState` / optimistic operations for rollbacks
- Store types live in each feature's `types.ts` (and `src/lib/stores/loading.ts`)

## Zustand Store Conventions
- One store per domain (`board`, `column`, `collapsed-columns`, `task`, `loading`)
- Export hooks: `useBoardStore`, `useColumnStore`, `useTaskStore`, `useLoadingStore`
- Always type state and actions with feature types

## Zod Schemas (`src/features/*/schemas/`)
- One file per domain, matching actions and DAL domains
- Reuse schemas in both server actions (validation) and client forms

## Component Conventions
- Server Components by default — only add `"use client"` when needed
- Use Suspense boundaries for async Server Components
- Toasts: use `sonner` (`toast.success`, `toast.error`) in client event handlers only
- Drag-and-drop: use `dnd-kit` with `src/providers/dnd-provider.tsx`
- Animations: use `motion` (Framer Motion)

## Plans
- Make plans extremely concise — sacrifice grammar for brevity
- End every plan with a list of unresolved questions, if any

