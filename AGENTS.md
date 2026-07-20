# DevDaily — Agent Guide

The authoritative guide for working in this repository is **[CLAUDE.md](./CLAUDE.md)**.
It covers the commands (build, lint, test, typecheck, seed), the architecture
(Next.js App Router, NextAuth v5, Prisma/Postgres, the Server-Action vs
Route-Handler split), and the data model.

## Quick reference

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server (Next.js + Turbopack) |
| `npm run build` | Typecheck + production build |
| `npm run lint` | ESLint (flat config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright end-to-end tests |
| `npm run db:seed` | Seed curriculum + AI-generated lessons |

Use **npm** (the lockfile is committed). Run `npm run build` and `npm run lint`
before committing.

## Curriculum & seeding

The curriculum *structure* (paths, concepts, prerequisite graph, achievements)
lives in `prisma/curriculum.ts` as product configuration. Lesson *content* is
generated at seed time by the AI pipeline in `prisma/seed.ts` and requires
`GOOGLE_GENERATIVE_AI_API_KEY`. There is no placeholder/demo content — the seed
fails loudly rather than inserting filler, so production databases stay free of
fake data.
