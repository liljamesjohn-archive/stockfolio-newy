---
name: git-branch
description: >
  Create a new feature branch that follows the project's branch-naming convention.
  Use whenever starting a new unit of work, before making edits, or when the user asks
  to "start a branch", "create a branch", "switch to a new branch", or "begin work on X".
  Ensures branches are cut from an up-to-date `main`, named `<type>/<short-slug>`, and
  switched into cleanly.
---

# Create a Feature Branch

Keep it minimal. One branch per logical unit of work. Always branch from a clean, up-to-date `main`.

## 1) Preflight

Run in parallel:

```bash
git status --short --branch
git rev-parse --abbrev-ref HEAD
```

Refuse to proceed if:

- working tree has uncommitted changes — ask the user to commit, stash, or discard first
- an in-progress rebase, merge, or cherry-pick exists
- current branch is already a feature branch and the user has not explicitly asked to branch off of it (default: branch off `main`)

## 2) Sync `main`

```bash
git switch main
git pull --ff-only
```

If `pull --ff-only` fails, stop and report — do not force, do not rebase automatically.

## 3) Name the branch

Format: `<type>/<short-slug>`

- `type` ∈ `feat | fix | chore | docs | refactor | test | perf | ci | build`
- `slug` is lowercase kebab-case, ≤ 40 chars, describes the **outcome** not the steps
- no trailing slashes, no uppercase, no underscores, no spaces

Regex: `^(feat|fix|chore|docs|refactor|test|perf|ci|build)/[a-z0-9][a-z0-9-]{1,39}$`

### Examples

- `feat/portfolio-import`
- `fix/auth-token-expiry`
- `chore/bump-next-16`
- `docs/git-workflow-proposal`

### Picking the type

- **feat** — new user-visible capability
- **fix** — bug fix
- **chore** — tooling, config, deps (no runtime behavior change)
- **docs** — docs only
- **refactor** — internal restructure, no behavior change
- **test** — tests only
- **perf** — performance improvement
- **ci** — CI config changes
- **build** — build system or external deps

If the task spans types, pick the **dominant** one. If it cannot be narrowed, the task is too big — split it first.

## 4) Create and switch

```bash
git switch -c <type>/<slug>
```

Verify:

```bash
git rev-parse --abbrev-ref HEAD
```

Output must exactly match the new branch name.

## 5) Report

Tell the user:

- branch name created
- base commit SHA (`git rev-parse --short HEAD`)
- next action (usually: make edits, then invoke `git-commit`)

## Guardrails

- Never branch off a non-`main` base unless the user explicitly requests it.
- Never rename an existing branch to "fix" a bad name — create a new one and migrate commits if needed.
- Never push the branch here. Pushing belongs to `git-pr`.
- If the user proposes a name that violates the regex, propose a corrected name and confirm before creating.
