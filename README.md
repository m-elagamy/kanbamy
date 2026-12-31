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

- **Unlimited boards** with custom columns and reusable templates.
- **Rich tasks** with Markdown descriptions, tags, and priorities.
- **AI assistant** powered by Gemini for writing polish and tag suggestions.
- **Drag-and-drop** reordering with keyboard and screen-reader support.
- **Search & triage** with a command palette and needs-attention, stale, and high-priority views.
- **Instant demo** to explore the workspace without signing up.

## Architecture

- **Cache Components & PPR:** Streams dynamic workspace data into a cached shell using Next.js 16 `cacheComponents` and `partialPrefetching`, invalidated via `updateTag()`.
- **Action guard:** Every Server Action runs through `withActionGuard` for ownership checks and Upstash Redis rate limits (fail-closed on AI calls).
- **Fractional indexing:** Drag-and-drop updates only the moved item's order key with `fractional-indexing`, paired with optimistic UI and rollback.

## Getting started

Copy `.env.example` to `.env.local`, configure your keys, then:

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
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET` — Clerk auth
- `GEMINI_API_KEY` — Gemini AI features
- `KV_REST_API_URL`, `KV_REST_API_TOKEN` — Upstash Redis rate limiting

```bash
pnpm lint
pnpm type-check
pnpm build
```

</details>

## Stack

- [Next.js 16](https://nextjs.org): App Router, Cache Components, Partial Prefetching, Server Actions
- [React 19](https://react.dev) with React Compiler
- [TypeScript](https://www.typescriptlang.org) & [Tailwind CSS v4](https://tailwindcss.com)
- [Prisma 7](https://www.prisma.io) on PostgreSQL
- [Clerk](https://clerk.com), [Google Gemini](https://ai.google.dev), [Upstash Redis](https://upstash.com)
- [dnd-kit](https://dndkit.com), [Zustand](https://zustand.docs.pmnd.rs), [Immer](https://immerjs.github.io/immer/), [Zod](https://zod.dev)

---

<sub>© 2026 Kanbamy. All rights reserved.</sub>
