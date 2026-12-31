<div align="center">
  <img src="src/app/icon.png" alt="Kanbamy" width="56" height="56" />
  <h1>Kanbamy</h1>
  <p>Personal Kanban for turning plans into a clear, manageable flow — 100% free with no limits.</p>
  <p>
    <a href="https://kanbamy.com/">Open Kanbamy</a>
    ·
    <a href="https://kanbamy.com/demo/enter">Try live demo →</a>
  </p>
</div>

---

<p align="center">
  <img src="src/app/opengraph-image.png" alt="Kanbamy" width="100%" />
</p>

## Features

- **Unlimited boards & workflows** with customizable columns and reusable templates.
- **Rich tasks** with Markdown descriptions, tags, and priority levels.
- **AI writing & tagging** powered by Gemini to polish descriptions and suggest tags.
- **Drag-and-drop reordering** for tasks and columns, including keyboard and screen-reader support.
- **Search & triage** with a command palette, pagination, and needs-attention, stale, and high-priority views.
- **Auth & instant demo** with private Clerk workspaces plus a temporary no-signup demo.

## Architecture

- **Action guard & tiered rate limiting** — Every Server Action runs through `withActionGuard` for ownership checks and Upstash Redis limits (`read`, `write`, `ai`), failing closed with a global daily quota on AI calls.
- **Fractional-index reordering** — Drag-and-drop uses `fractional-indexing` so moves update only the moved item's order key, paired with optimistic UI updates and rollback on failure.
- **Granular caching** — Uses Next.js 16 `cacheComponents` and `partialPrefetching` with user- and board-scoped cache tags invalidated via `updateTag()`.
- **Unified access & auto-cleanup** — Clerk accounts and ephemeral demo sessions share one request-cached `resolveWorkspaceOwner` boundary (with `unauthorized()`), while expired demo records are purged transactionally via `@vercel/schedules`.

## Getting started

Kanbamy runs on PostgreSQL. Copy `.env.example` to `.env.local`, fill in your keys, then:

```bash
pnpm install
pnpm db:migrate
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Browse the database with `pnpm db:studio`.

<details>
<summary>Environment variables & scripts</summary>

Required in `.env.local`:

- `DATABASE_URL` — PostgreSQL connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET` — Clerk authentication
- `GEMINI_API_KEY` — AI writing improvement and tag suggestions
- `KV_REST_API_URL`, `KV_REST_API_TOKEN` — Upstash Redis rate limiting

Checks:

```bash
pnpm lint
pnpm type-check
pnpm build
```

</details>

## Stack

- [Next.js 16](https://nextjs.org): App Router, Cache Components, Partial Prefetching, Server Actions
- [React 19](https://react.dev) with React Compiler
- [TypeScript](https://www.typescriptlang.org) and [Tailwind CSS v4](https://tailwindcss.com)
- [Prisma 7](https://www.prisma.io) on PostgreSQL
- [Clerk](https://clerk.com) authentication
- [Google Gemini](https://ai.google.dev) for AI features
- [Upstash Redis](https://upstash.com) for rate limiting
- [dnd-kit](https://dndkit.com), [Zustand](https://zustand.docs.pmnd.rs), [Immer](https://immerjs.github.io/immer/), and [Zod](https://zod.dev)

## License

Kanbamy is proprietary software. Source code is viewable publicly, with no license granted to use, modify, or redistribute without prior permission.

Bug reports and suggestions are welcome via [GitHub Issues](https://github.com/m-elagamy/kanbamy/issues).
