# Deployment

How Stockfolio ships to production. Production-only today; staging is deferred.

The Next.js dashboard runs on Vercel. The Postgres schema lives in a hosted Supabase project. The two are deployed independently and coordinated by convention rather than infrastructure, so the rules below matter as much as the topology diagram.

## Topology

```
PR                →  CI:  lint · check-types · build · db-check · Vercel preview
main (squash)     →  Vercel Git integration auto-deploys apps/dashboard
                  →  Deploy DB migrations workflow (manual dispatch)
```

- `apps/dashboard` is the only deployable application. `apps/database` is CLI tooling for local schema work and is never deployed.
- Vercel's skip-unaffected detection handles no-op pushes: when a commit does not touch `apps/dashboard`'s dependency graph, Vercel skips the build automatically. No custom `ignoreCommand` is needed.
- Migrations must be additive. Old dashboard builds must keep working against the new schema for the window between DB apply and the next Vercel deploy.

## Services

| Service   | Project / repo              | Identifier                                                             |
| --------- | --------------------------- | ---------------------------------------------------------------------- |
| Supabase  | `stockfolios` (hosted)      | `wsbnaafhwhslhhybjmmh`                                                 |
| Vercel    | `stockfolio-dashboard`      | `prj_DvJOQU0GBuCVxhdBWsBTmMY4TCLU`, team `team_8E6iST2mEQacYKSrdrw5qQql` |
| GitHub    | `liljamesjohn/stockfolio`   | —                                                                      |

## Vercel

The project is imported via Vercel's GitHub integration, which auto-deploys every push to `main` and opens a preview deployment per pull request.

**Configuration**

- Framework Preset: Next.js
- Root Directory: `apps/dashboard` with *Include source files outside of the Root Directory* enabled (needed because the app imports from `packages/*`)
- Build / Install / Output: defaults; **do not** add `turbo prune`
- Node: 24.x (Vercel default; repo `engines` requires `>=20.9`)
- Production URL: <https://stockfolio-dashboard.vercel.app>

**Environment variables** (Production, Preview, Development — managed in the Vercel Dashboard):

- `SUPABASE_URL` → `https://wsbnaafhwhslhhybjmmh.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` → `sb_publishable_…`

`SUPABASE_SECRET_KEY` is intentionally unset. Add it, marked **Sensitive**, when the first server-side admin call lands.

**Pulling env locally**

```sh
cd apps/dashboard
pnpm dlx vercel link            # once per app
pnpm dlx vercel env pull .env.local
```

Each app has its own `.vercel/project.json`. `.env*.local` are gitignored.

## Supabase

Hosted project `stockfolios` (ref `wsbnaafhwhslhhybjmmh`) lives in the `James Messingham` organization, region `us-east-1`, on the Free plan. Local CLI work is linked via:

```sh
cd apps/database
supabase link --project-ref wsbnaafhwhslhhybjmmh
```

The DB password is a secret that neither the Supabase MCP nor the CLI can retrieve or reset — it is UI-only. Rotate via *Supabase Dashboard → stockfolios → Settings → Database → Reset database password*, then mirror the new value into the GitHub secret `SUPABASE_DB_PASSWORD`.

## GitHub configuration

### Secrets (Actions)

| Name                    | Source                                                           |
| ----------------------- | ---------------------------------------------------------------- |
| `SUPABASE_ACCESS_TOKEN` | <https://supabase.com/dashboard/account/tokens>                  |
| `SUPABASE_DB_PASSWORD`  | Supabase Dashboard → Settings → Database → Reset database password |
| `SUPABASE_PROJECT_REF`  | `wsbnaafhwhslhhybjmmh`                                            |
| `TURBO_TOKEN`           | Vercel → Account Settings → Tokens (scope = `james-messingham`)  |

### Variables (Actions)

| Name         | Value              |
| ------------ | ------------------ |
| `TURBO_TEAM` | `james-messingham` |

Variables (not secrets) are used for non-sensitive values so they are visible unmasked in workflow logs.

### Environments

`production` exists as a bare environment. Required reviewers, wait timers, and deployment-branch policies are not attached because GitHub Free on a private repo does not support environment protection rules. The manual `workflow_dispatch` trigger on `Deploy DB migrations` stands in as the compensating approval gate; flip back to automated `push: main` once the plan supports protection rules.

## Workflows

### `.github/workflows/ci.yml`

Runs on every pull request and every push to `main`. The jobs — `lint`, `check-types`, `build`, `db-check` — are the required status checks on `main`'s branch-protection rule.

- The workflow env block exposes `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` as placeholders. `@t3-oss/env-nextjs` validates on import, so any non-empty string satisfies the build; real Supabase values stay in Vercel.
- `TURBO_TOKEN` and `TURBO_TEAM` are exposed at the workflow level so every job shares the Vercel-hosted Turbo remote cache. Cache hits are free to use and make reruns noticeably faster.
- `db-check` starts a local Supabase stack, regenerates types from the schema, and fails the PR if `packages/supabase/src/types/database.ts` drifts from the committed file.

### `.github/workflows/deploy-db.yml`

Manual `workflow_dispatch` only. The job links the hosted project with `--password`, runs `supabase db push --dry-run` (SQL is printed to the run log), then applies with `supabase db push`. Concurrency group `db-deploy-prod` prevents two operators from racing.

Run it from the GitHub Actions tab on `main` whenever a migration has been merged. There is no automation to trigger it for you today — see issue #17 for follow-up on aligning this with Vercel's auto-deploys.

### Vercel → `main`

Vercel's native Git integration watches `main` and deploys `apps/dashboard` whenever a merge touches its dependency graph. No GitHub Actions path drives production deploys; branch protection already gates `main` behind the CI status checks.

## Developer workflow

### Schema change

1. Cut a feature branch with the `git-branch` skill.
2. `cd apps/database && supabase migration new <name>`, then write SQL.
3. `supabase db reset` locally to validate.
4. `pnpm --filter @repo/database gen-types` to regenerate `packages/supabase/src/types/database.ts`.
5. Commit migration and types together with the `git-commit` skill.
6. Open a draft PR with the `git-pull-request` skill. CI's `db-check` job will confirm the committed types still match the schema.
7. Merge the PR (squash).
8. From the Actions tab on `main`, run *Deploy DB migrations*. Review the `--dry-run` SQL, then allow the apply to proceed.
9. Vercel redeploys automatically when the same merge touches dashboard code. If the PR only touched `apps/database`, no Vercel build runs.

### App change

Ordinary merges to `main` trigger Vercel automatically. Nothing else to do.

### Combining app + migration in one PR

Avoid it when the app code depends on the new schema — Vercel will deploy the app before you dispatch the migration, and the dashboard will error against the old schema. Split into two PRs:

1. Ship the migration PR first. Dispatch *Deploy DB migrations*. Verify with the Supabase MCP (`list_migrations`, `list_tables`).
2. Ship the app PR that depends on the new schema.

Issue #17 tracks infrastructure-level fixes for this ordering.

## Environment variable matrix

| Variable                                | Vercel prod | GitHub Actions CI | `.env.local` | Sensitive |
| --------------------------------------- | ----------- | ----------------- | ------------ | --------- |
| `SUPABASE_URL`                          | ✅           | placeholder       | ✅            | no        |
| `SUPABASE_PUBLISHABLE_KEY`              | ✅           | placeholder       | ✅            | no        |
| `SUPABASE_SECRET_KEY`                   | future      | —                 | future       | **yes**   |
| `NEXT_PUBLIC_SUPABASE_URL`              | future*     | placeholder       | future       | no        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`  | future*     | placeholder       | future       | no        |

\* Required once `@supabase/ssr`'s `createBrowserClient` lands in a Client Component; Next.js inlines `NEXT_PUBLIC_*` at build time and they must exist in Vercel's Production scope.

`turbo.json`'s `build.env` and `dev.env` must list every variable the app reads, or the Turbo cache key will not invalidate when values change. Keep both lists in sync with the Vercel env panel.

## Rollback and safeguards

- `supabase db push --dry-run` runs before every apply — the full SQL is captured in the workflow log.
- Migrations are additive-only. For destructive changes, split across PRs: expand → migrate → contract.
- Committed migration files are immutable. Forward-fix with a new migration; never edit or delete a historical file.
- Take a Supabase backup (Dashboard → Database → Backups) before any destructive change.
- Pull request template includes a SQL-review checklist that reviewers must tick.
- Vercel rollback: Dashboard → Deployments → Promote a prior deployment. Independent of the database.

## Known limitations and future work

- **Staging**. Two options when ready: a second Supabase project + Vercel preview env, or Supabase Branching + Vercel previews. Branching is the lower-friction path once we outgrow prod-only.
- **Strict CI-green-before-deploy coupling**. Branch protection blocks merges to `main` until CI passes, which implicitly gates post-merge Vercel deploys. If that assumption ever breaks, switch to a GH-Actions-driven `vercel deploy --prod` with explicit `needs:` chaining.
- **Database branching per PR**, point-in-time recovery, and read replicas are all deferred.
- **Open tracking issues**: #15 (first end-to-end bootstrap migration), #17 (ordering between Vercel deploy and Supabase migration).
