# Deployment

Production-only. Staging deferred. Next.js dashboard ships on Vercel, Postgres schema ships on Supabase, migrations run before app deploy.

## Topology

```
PR                →  CI: lint · check-types · build · db-check
main (squash)     →  deploy-db.yml: supabase db push (manual-approval gate)
                  →  Vercel Git integration auto-deploys apps/dashboard
```

- `apps/dashboard` is the only deployable app. `apps/database` is tooling, never deployed.
- Skip-unaffected handles dashboard no-op pushes: Vercel sees no change in `apps/dashboard`'s dep graph and skips the build. No `ignoreCommand` needed.
- DB migrates before app promotes. Migrations must be additive so the old dashboard build keeps working for the window between DB apply and Vercel swap.

## Services

| Service  | Project                | ID / ref                        |
| -------- | ---------------------- | ------------------------------- |
| Supabase | `stockfolios` (hosted) | `wsbnaafhwhslhhybjmmh`          |
| Vercel   | `stockfolio-dashboard` | `prj_DvJOQU0GBuCVxhdBWsBTmMY4TCLU` · team `james-messingham` (`team_8E6iST2mEQacYKSrdrw5qQql`) · `https://stockfolio-dashboard.vercel.app` |
| GitHub   | `liljamesjohn/stockfolio` | —                            |

## Vercel project (`stockfolio-dashboard`)

Imported via Dashboard on 2026-04-22. Git integration watches `main` and auto-deploys. First production deploy (`dpl_CGzJp5HLWshWraj1CFsxxPh6gtzP`) went green from the merge of #14.

Current settings:

- **Framework Preset**: Next.js
- **Root Directory**: `apps/dashboard` with *Include source files outside of the Root Directory* enabled
- **Build / Install / Output**: defaults (no `turbo prune`)
- **Node**: 24.x (Vercel default; repo `engines` requires `>=20.9`)
- **Environment Variables** (Production / Preview / Development):
  - `SUPABASE_URL` = `https://wsbnaafhwhslhhybjmmh.supabase.co`
  - `SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_6YgVtQv1Ba-zt7Bo3T4k-A_s1ch0wy8`
- `SUPABASE_SECRET_KEY` not set. Add when first server-side admin call lands; mark as **Sensitive**.

Pull env locally:

```sh
cd apps/dashboard
pnpm dlx vercel link      # once
pnpm dlx vercel env pull .env.local
```

## Supabase project setup (hosted `stockfolios`)

Hosted project `stockfolios` created via MCP on 2026-04-22 (org `James Messingham`, region `us-east-1`, free tier). Ref `wsbnaafhwhslhhybjmmh`. Link it locally + wire CI:

```sh
cd apps/database
supabase link --project-ref wsbnaafhwhslhhybjmmh
```

No remote migrations pushed yet. First merge to `main` with a migration under `apps/database/supabase/migrations/` will apply it via CI.

**Reset DB password** (one-time, before first CI run): Supabase Dashboard → Project `stockfolios` → Settings → Database → *Reset database password*. Store output in GitHub secret `SUPABASE_DB_PASSWORD` + your password manager. Supabase MCP intentionally cannot fetch or reset this — UI-only operation.

## GitHub secrets + variables

Settings → Secrets and variables → Actions.

**Secrets** (Repository secrets):

| Name                     | Source                                                           |
| ------------------------ | ---------------------------------------------------------------- |
| `SUPABASE_ACCESS_TOKEN`  | https://supabase.com/dashboard/account/tokens                    |
| `SUPABASE_DB_PASSWORD`   | Supabase → Project Settings → Database → Reset database password |
| `SUPABASE_PROJECT_REF`   | `wsbnaafhwhslhhybjmmh`                                            |
| `TURBO_TOKEN`            | Vercel → Account Settings → Tokens (scope = `james-messingham`) |

**Variables** (Repository variables — _not_ secrets, so they are not masked in logs):

| Name         | Value              |
| ------------ | ------------------ |
| `TURBO_TEAM` | `james-messingham` |

## GitHub environment: `production`

Bare environment `production` exists (created via API). No protection rules attached — **GitHub Free on a private repo does not support required reviewers, wait timers, or deployment-branch policies**. Those require GitHub Pro/Team or a public repo.

**Compensating control**: `deploy-db.yml` triggers on `workflow_dispatch` only (manual click in the Actions tab) instead of `push: main`. Manual trigger = approval gate without a paid plan. Trade-off: migrations don't land automatically after merge — you click "Run workflow" on main. Flip to `push: main` with paths filter once repo is public or upgraded.

## Workflows

### `.github/workflows/ci.yml` (existing)

Runs on every PR + push to main: `lint`, `check-types`, `build`. These are the required status checks on the `main` branch protection rule. Env vars use placeholders (`SUPABASE_URL=https://ci.example.com`, `SUPABASE_PUBLISHABLE_KEY=ci-placeholder-key`) — `@t3-oss/env-nextjs` validates on import, so any non-empty string passes. No real secrets needed at build time.

Add to every CI job:

```yaml
env:
  TURBO_TOKEN: ${{ secrets.TURBO_TOKEN }}
  TURBO_TEAM:  ${{ vars.TURBO_TEAM }}
```

Shared Turbo remote cache between GitHub + Vercel.

Add a new `db-check` job on PRs that alter `apps/database/**`: start local Supabase, regenerate types, `git diff --exit-code packages/supabase/src/types/database.ts`. Blocks drift between committed types and schema.

### `.github/workflows/deploy-db.yml` (new)

```yaml
name: Deploy DB migrations
on:
  workflow_dispatch:
concurrency:
  group: db-deploy-prod
  cancel-in-progress: false
jobs:
  migrate:
    runs-on: ubuntu-latest
    environment: production
    defaults:
      run:
        working-directory: apps/database
    env:
      SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
      SUPABASE_DB_PASSWORD:  ${{ secrets.SUPABASE_DB_PASSWORD }}
      SUPABASE_PROJECT_REF:  ${{ secrets.SUPABASE_PROJECT_REF }}
    steps:
      - uses: actions/checkout@v6
      - uses: supabase/setup-cli@v1
        with:
          version: 2.93.0
      - run: supabase link --project-ref "$SUPABASE_PROJECT_REF" --password "$SUPABASE_DB_PASSWORD"
      - run: supabase db push --dry-run
      - run: supabase db push
```

Manual trigger via `workflow_dispatch` (no protection rules on free plan). Merge PR → open Actions tab → pick *Deploy DB migrations* → click **Run workflow** on `main`. `--dry-run` step logs the full SQL so it is visible in the run record before real apply. Flip trigger to `push: main` with `paths: ['apps/database/supabase/migrations/**']` once a paid plan or public repo enables `environment` protection rules.

### Vercel → main

Vercel Git integration watches `main`. Push to main triggers production build from `apps/dashboard`. No GitHub Actions CLI deploy — branch protection already gates `main` behind required CI checks.

**Build order**: DB migrate job and Vercel build run independently on the same push. Vercel's build is fast (Next.js compile + static gen); migrations are quick for small schema deltas. In practice migration completes first thanks to the approval gate blocking propagation. If/when a migration is large, pause the Vercel deploy via the dashboard, let DB finish, then redeploy.

## Developer workflow

**Schema change**:
1. `git-branch` → `feat/<slug>`.
2. `cd apps/database && supabase migration new <name>` + write SQL.
3. `supabase db reset` locally to validate.
4. `pnpm --filter @repo/database gen-types` → regenerate `packages/supabase/src/types/database.ts`.
5. `git-commit` migration + types together.
6. `git-pull-request` → draft PR. CI runs `db-check` against the migration.
7. Reviewer reads the SQL diff. Checklist item in PR template.
8. Merge → approval gate → `supabase db push` → Vercel deploys.

**Pull prod env locally**:

```sh
cd apps/dashboard
pnpm dlx vercel link        # once
pnpm dlx vercel env pull .env.local
```

Each app gets its own `.vercel/project.json`. `.env*.local` are gitignored.

## Env var matrix

| Var                                   | Vercel prod | GH Actions CI | `.env.local` | Sensitive |
| ------------------------------------- | ----------- | ------------- | ------------ | --------- |
| `SUPABASE_URL`                        | ✅          | placeholder   | ✅           | no        |
| `SUPABASE_PUBLISHABLE_KEY`            | ✅          | placeholder   | ✅           | no        |
| `SUPABASE_SECRET_KEY`                 | future      | —             | future       | **yes**   |
| `NEXT_PUBLIC_SUPABASE_URL`            | future*     | placeholder   | future       | no        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`| future*     | placeholder   | future       | no        |

\* Add when the first browser-side Supabase client (`createBrowserClient`) lands. Next.js inlines `NEXT_PUBLIC_*` at build time; they must exist in Vercel's Production env at build.

`turbo.json`'s `build.env` and `dev.env` must list every variable the app reads. Updating env requires updating `turbo.json` or the Turbo cache key will not invalidate. Currently lists `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`. Extend when secret / public vars land.

## Rollback + safeguards

- `supabase db push --dry-run` step before apply — SQL printed to run log.
- Approval gate on `production` environment — manual confirm before migration executes.
- **Additive-only migrations**. For any destructive change: expand → migrate → contract across separate PRs so old app code keeps working during the Vercel swap window.
- Never edit or delete committed migration files. Forward-fix with a new migration.
- Take a Supabase backup (Dashboard → Database → Backups) before any destructive operation.
- PR template checkbox: "Reviewed generated SQL in `apps/database/supabase/migrations/*.sql`".
- Vercel rollback: Dashboard → Deployments → Promote prior deployment. Independent of DB.

## Out of scope (later)

- **Staging**. Options when ready: (a) second Supabase project + Vercel preview env pointed at it, (b) Supabase Branching + Vercel Preview deployments. Branching is the zero-config path once we outgrow prod-only.
- **Strict CI-green-before-deploy coupling**. Today: branch protection blocks merge-to-main until CI passes, so post-merge Vercel deploy is implicitly gated. If that assumption breaks, switch to GH Actions `vercel deploy --prod` with explicit `needs:` chaining.
- **Database branching per PR**, PITR, read replicas.

## Execution checklist

One-time setup — run in order.

- [x] Import `liljamesjohn/stockfolio` into Vercel (project `stockfolio-dashboard`, `prj_DvJOQU0GBuCVxhdBWsBTmMY4TCLU`).
- [x] `cd apps/database && supabase link --project-ref wsbnaafhwhslhhybjmmh`.
- [x] Create Vercel scoped access token → GitHub secret `TURBO_TOKEN`.
- [x] Create Supabase personal access token → GitHub secret `SUPABASE_ACCESS_TOKEN`.
- [x] Reset Supabase DB password → GitHub secret `SUPABASE_DB_PASSWORD`.
- [x] Create GitHub environment `production` (bare — protection rules blocked on Free+private plan).
- [x] Commit `.github/workflows/deploy-db.yml`.
- [x] Update `.github/pull_request_template.md` with "Reviewed migration SQL" checkbox.
- [x] Smoke test: trigger *Deploy DB migrations* manually against zero migrations → link + push green.
- [x] Set GitHub secret `SUPABASE_PROJECT_REF` = `wsbnaafhwhslhhybjmmh`.
- [x] Set GitHub variable `TURBO_TEAM` = `james-messingham`.
- [ ] Set GitHub secret `SUPABASE_ACCESS_TOKEN` (user-supplied PAT).
- [ ] Set GitHub secret `SUPABASE_DB_PASSWORD` (user-supplied, from dashboard reset).
- [x] Set GitHub secret `TURBO_TOKEN` (user-supplied, after Vercel project import).
- [x] Add `env: { TURBO_TOKEN, TURBO_TEAM }` block to `.github/workflows/ci.yml` (workflow level).
- [ ] Add `db-check` job to `.github/workflows/ci.yml`.
- [ ] First real migration: see issue #15 — land a bootstrap schema change and verify the full pipeline end-to-end.
