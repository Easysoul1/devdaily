# DevDaily — Agent Guide

## State of the project

**Greenfield.** Only the Next.js 16 scaffold exists (`create-next-app` with App Router, TypeScript strict, Tailwind CSS v4, ESLint flat config). The README describes a full product plan, but these planned dependencies are **not installed** yet:

- Prisma / PostgreSQL
- NextAuth.js
- OpenAI / Vercel AI SDK
- Any UI components, API routes, or database schema

Treat any directory or file referenced in the README's project structure (`src/components/`, `src/lib/`, `src/server/`, `prisma/`) as aspirational — create them when needed.

## Key commands

| Command | What it does |
|---|---|
| `npm run dev` | Start dev server (Next.js 16 with Turbopack) |
| `npm run build` | Full typecheck + production build |
| `npm run lint` | ESLint 9 flat config (`.mjs`) |
| `npm start` | Production server |

All commands use **npm** (lockfile present; do not switch to pnpm/yarn without asking).

Run `build` before committing — it catches type errors and build failures.

## Project structure (actual)

```
src/app/           # App Router pages (boilerplate only)
  layout.tsx       # Root layout, Geist font via next/font/google
  page.tsx         # Home page
  globals.css      # Tailwind v4 entry
public/            # Static assets (Next.js boilerplate SVGs)
onboarding/        # Screenshot references for UI design (11 images)
```

## Config quirks

- **Import alias**: `@/*` → `./src/*`. Use `@/app/...`, `@/components/...`, etc.
- **No `pages/` directory** — everything is App Router.
- **`next-env.d.ts` is auto-generated and gitignored** — never edit it.
- **`.env*` files are gitignored** — any work needing env vars must create a `.env` file (there is no `.env.example` either; create one if you introduce env vars).
- **ESLint** uses the flat config (`eslint.config.mjs`) — config changes go there, not `.eslintrc.*`.
- **PostCSS** uses `@tailwindcss/postcss` plugin (Tailwind v4).

## Useful facts

- Onboarding UI screenshots live in `/onboarding/` — reference them for landing page and auth screen design.
- No CI / pre-commit hooks are set up yet.
- No test framework installed (Jest / Playwright / Vitrine not in `package.json`).
- The `dev` command uses Turbopack (Next.js 16 default) — this is fast but may behave differently from `build` for some edge cases. Always verify with `build` before shipping.
