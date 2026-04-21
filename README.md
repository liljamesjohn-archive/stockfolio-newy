# Stockfolio

Turborepo monorepo. Next.js dashboard, Supabase backend, shared packages.

## Structure

- `apps/dashboard` — Next.js 16 app (React 19, React Compiler, Tailwind v4)
- `apps/database` — Supabase CLI project (local DB, migrations, types gen)
- `packages/supabase` — server-side Supabase clients + env schema
- `packages/typescript-config` — shared `tsconfig` presets

## Prerequisites

- Node `>=20.9`
- pnpm `10` (`corepack enable`)
- Docker (for local Supabase)
- [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)

## Setup

```sh
pnpm install
cp apps/dashboard/.env.example apps/dashboard/.env.local
pnpm --filter @repo/database dev        # starts local Supabase stack
pnpm --filter @repo/database gen-types  # regenerates packages/supabase/src/types/database.ts
pnpm dev                                # runs all apps in dev mode
```

Copy `SUPABASE_PUBLISHABLE_KEY` from the `supabase start` output into `apps/dashboard/.env.local`.

## Common scripts

| Command | Action |
|---|---|
| `pnpm dev` | Run dev across workspaces (turbo) |
| `pnpm build` | Build all apps |
| `pnpm check-types` | Type-check all workspaces |
| `pnpm lint` | Ultracite check |
| `pnpm format` | Ultracite fix |
| `pnpm clean` | Remove `node_modules` tree-wide |

## Database workflow

- `pnpm --filter @repo/database diff` — generate migration from local schema drift
- `pnpm --filter @repo/database migrate` — rebuild DB, apply migrations, regen types
- `pnpm --filter @repo/database gen-types` — regenerate `packages/supabase/src/types/database.ts` from local DB

Generated types are linter-excluded (`biome.jsonc`).

## Conventions

- Shared dependency versions live in `pnpm-workspace.yaml` under `catalog:`. Reference as `"next": "catalog:"` in workspace `package.json`s.
- Code standards enforced by [Ultracite](https://www.ultracite.ai/). Pre-commit hook runs `ultracite fix`; pre-push runs type-check.
- TypeScript presets in `@repo/typescript-config` (`base.json`, `nextjs.json`, `react-library.json`).
