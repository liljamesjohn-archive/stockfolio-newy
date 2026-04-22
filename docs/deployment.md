# Deployment

Production-only. Next.js dashboard → Vercel. Postgres schema → Supabase. Independent deploys, coordinated by convention.

## Topology

```
PR      → CI: lint · check-types · build · db-check · Vercel preview
main    → Vercel Git integration auto-deploys apps/dashboard
        → Deploy DB migrations workflow (manual dispatch)
```

- `apps/dashboard`: only deployable. `apps/database`: CLI tooling, never deployed.
- Vercel skip-unaffected skips build when commit misses dashboard dep graph. No `ignoreCommand`.
- Migrations additive-only. Old dashboard must run against new schema during swap window.

## Services

| Service  | Project                  | ID                                                                      |
| -------- | ------------------------ | ----------------------------------------------------------------------- |
| Supabase | `stockfolios` (hosted)   | `wsbnaafhwhslhhybjmmh`                                                  |
| Vercel   | `stockfolio-dashboard`   | `prj_DvJOQU0GBuCVxhdBWsBTmMY4TCLU`, team `team_8E6iST2mEQacYKSrdrw5qQql` |
| GitHub   | `liljamesjohn/stockfolio`| —                                                                       |

## Vercel

GitHub integration: auto-deploy on push-to-main, preview per PR.

- Framework: Next.js
- Root Directory: `apps/dashboard`, *Include source files outside Root Directory* ON (app imports `packages/*`)
- Build / Install / Output: defaults. **No `turbo prune`.**
- Node: 24.x. `engines` = `>=20.9`.
- Prod: <https://stockfolio-dashboard.vercel.app>

Env vars (Production, Preview, Development — set in Dashboard):

- `SUPABASE_URL` = `https://wsbnaafhwhslhhybjmmh.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_…`

`SUPABASE_SECRET_KEY` unset. Add + mark **Sensitive** when first server-side admin call lands.

Pull env locally:

```sh
cd apps/dashboard
pnpm dlx vercel link                     # once per app
pnpm dlx vercel env pull .env.local
```

Each app has its own `.vercel/project.json`. `.env*.local` gitignored.

## Supabase

Hosted `stockfolios` in org `James Messingham`, region `us-east-1`, Free plan. Link local CLI:

```sh
cd apps/database
supabase link --project-ref wsbnaafhwhslhhybjmmh
```

DB password is UI-only — MCP and CLI cannot fetch or reset. Rotate via *Dashboard → stockfolios → Settings → Database → Reset database password*, mirror into GH secret `SUPABASE_DB_PASSWORD`.

## GitHub

### Secrets (Actions)

| Name                    | Source                                                  |
| ----------------------- | ------------------------------------------------------- |
| `SUPABASE_ACCESS_TOKEN` | <https://supabase.com/dashboard/account/tokens>         |
| `SUPABASE_DB_PASSWORD`  | Dashboard → Settings → Database → Reset                 |
| `SUPABASE_PROJECT_REF`  | `wsbnaafhwhslhhybjmmh`                                  |
| `TURBO_TOKEN`           | Vercel → Account → Tokens, scope `james-messingham`     |

### Variables (Actions)

| Name         | Value              |
| ------------ | ------------------ |
| `TURBO_TEAM` | `james-messingham` |

Variables = non-sensitive, unmasked in logs.

### Environment `production`

Bare environment. Free + private blocks required reviewers, wait timer, branch filter. Manual `workflow_dispatch` on *Deploy DB migrations* = compensating gate. Flip to `push: main` once plan unlocks protection rules.

## Workflows

### `.github/workflows/ci.yml`

Runs on PR + push-to-main. Jobs = required checks on `main`: `lint`, `check-types`, `build`, `db-check`.

- Workflow env exposes placeholder `SUPABASE_URL` + `SUPABASE_PUBLISHABLE_KEY`. `@t3-oss/env-nextjs` validates on import → any non-empty string passes. Real values stay in Vercel.
- `TURBO_TOKEN` + `TURBO_TEAM` at workflow level → all jobs share Vercel Turbo remote cache.
- `db-check`: starts local Supabase, regenerates types, fails PR if `packages/supabase/src/types/database.ts` drifts.

### `.github/workflows/deploy-db.yml`

Manual `workflow_dispatch` only. Links hosted project with `--password`, runs `supabase db push --dry-run` (SQL → log), then `supabase db push`. Concurrency group `db-deploy-prod` blocks overlap.

Run from Actions tab on `main` after migration merges. #17 tracks auto-trigger.

### Vercel → `main`

Git integration watches `main`, deploys `apps/dashboard` when its dep graph changes. No GH Actions deploy path; branch protection gates `main` behind CI.

## Developer workflow

### Schema change

1. `git-branch` → feature branch.
2. `cd apps/database && supabase migration new <name>`, write SQL.
3. `supabase db reset` locally.
4. `pnpm --filter @repo/database gen-types` → regenerates `packages/supabase/src/types/database.ts`.
5. `git-commit` migration + types together.
6. `git-pull-request` → draft PR. `db-check` verifies no drift.
7. Merge (squash).
8. Actions → *Deploy DB migrations* → review `--dry-run` SQL → apply.
9. Vercel redeploys if merge touched dashboard. If only `apps/database`, no Vercel build.

### App change

Push-to-main → Vercel deploys.

### App + migration in same PR

Avoid when app depends on new schema. Vercel deploys before dispatch runs → app errors against old schema. Split:

1. Merge migration PR. Dispatch *Deploy DB migrations*. Verify via Supabase MCP (`list_migrations`, `list_tables`).
2. Merge dependent app PR.

#17 tracks infra-level fix.

## Env var matrix

| Variable                               | Vercel prod | CI          | `.env.local` | Sensitive |
| -------------------------------------- | ----------- | ----------- | ------------ | --------- |
| `SUPABASE_URL`                         | ✅           | placeholder | ✅            | no        |
| `SUPABASE_PUBLISHABLE_KEY`             | ✅           | placeholder | ✅            | no        |
| `SUPABASE_SECRET_KEY`                  | future      | —           | future       | **yes**   |
| `NEXT_PUBLIC_SUPABASE_URL`             | future*     | placeholder | future       | no        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | future*     | placeholder | future       | no        |

\* Required when `@supabase/ssr` `createBrowserClient` lands in Client Component. Next.js inlines `NEXT_PUBLIC_*` at build time, must exist in Vercel prod.

`turbo.json` `build.env` + `dev.env` must list every var the app reads, else cache key won't invalidate. Keep synced with Vercel env.

## Rollback + safeguards

- `supabase db push --dry-run` before every apply. SQL in workflow log.
- Additive-only migrations. Destructive changes: expand → migrate → contract, across PRs.
- Committed migrations immutable. Forward-fix only.
- Supabase backup (Dashboard → Database → Backups) before destructive change.
- PR template includes SQL-review checklist.
- Vercel rollback: Dashboard → Deployments → Promote prior. Independent of DB.

## Limitations + future work

- **Staging**: deferred. Options = second Supabase project + Vercel preview env, OR Supabase Branching + Vercel previews. Branching = lower friction.
- **Strict CI-green-before-deploy coupling**: branch protection implicitly gates Vercel via merge requirement. If broken, switch to GH Actions `vercel deploy --prod` + `needs:` chain.
- **DB branching per PR, PITR, read replicas**: deferred.
- **Open issues**: #15 (first bootstrap migration), #17 (Vercel ↔ Supabase deploy ordering).
