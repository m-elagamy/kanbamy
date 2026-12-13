# Kanbamy

![Kanbamy](src/app/opengraph-image.png)

Personal Kanban for turning plans into a clear, manageable flow — 100% free with no usage limits.

[Open Kanbamy](https://kanbamy.com/) · [Try Live Demo](https://kanbamy.com/demo/enter)

Kanbamy is a personal task management application built around boards, columns, and focused execution. It keeps the everyday workflow compact: create unlimited boards, move work through its stages, polish descriptions with AI, and quickly spot the tasks that need attention.

A temporary demo workspace lets you explore the product immediately without creating an account.

## Key features

- Unlimited boards with customizable columns and reusable workflow templates
- Tasks with Markdown descriptions, tags, and priority levels
- AI-assisted writing improvement and smart tag suggestions
- Drag-and-drop task and column reordering, including keyboard interaction
- Board and workspace task search with command palette and pagination
- Needs attention, stale, and high-priority task views
- Clerk authentication and private, user-scoped workspaces
- Temporary demo workspace for exploring the application without signing up

## Tech stack

- Next.js 16 App Router, React 19, and TypeScript
- Tailwind CSS v4, Radix UI primitives, and shadcn/ui-style components
- Prisma 7 with PostgreSQL
- Clerk authentication
- Zustand, Immer, and dnd-kit
- Zod, Motion, and Vercel Analytics / Speed Insights

## Engineering highlights

- Server-rendered dashboard and task pages with protected routes
- Server Actions validate mutations before delegating to an ownership-scoped data access layer
- Task and column reordering uses optimistic client state with rollback when persistence fails
- Cache tags are invalidated at the user and board level after relevant mutations
- Drag-and-drop includes keyboard sensors and task-specific screen-reader announcements

## Local development

```bash
git clone https://github.com/m-elagamy/kanbamy.git
cd kanbamy
pnpm install
```

Copy `.env.example` to `.env.local` and configure:

- `DATABASE_URL` (PostgreSQL connection string)
- Clerk keys (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `CLERK_WEBHOOK_SIGNING_SECRET`)
- `GEMINI_API_KEY` (for AI writing and tag suggestions)
- Upstash Redis keys (`KV_REST_API_URL`, `KV_REST_API_TOKEN`, etc. for rate limiting)
- `GITHUB_TOKEN` (optional, for higher GitHub API rate limits on repo stats)

Then run the database migrations and start the development server:

```bash
pnpm db:migrate
pnpm dev
```

Useful checks:

```bash
pnpm lint
pnpm type-check
pnpm build
```

## Contributing

Contributions, bug reports, and feature suggestions are welcome. Feel free to open an issue or submit a pull request.

## License

Kanbamy is proprietary software. The source code is publicly available for viewing, but no license is granted to use, modify, or redistribute without prior permission.

© 2026 Kanbamy. All rights reserved.