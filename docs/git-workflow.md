# Git Workflow

GitHub Flow. One long-lived branch (`main`). Short-lived feature branches. Every change lands via PR.

## Why this model

- **One mental model**: branch → commit → PR → merge → deploy.
- **PR = guardrail**: forced review surface for diff, CI, human approval. No commit reaches `main` without passing.
- **Traceability free**: every change ties to title, description, CI record, merge commit.
- **Scales**: add collaborator = same flow. Add staging = deploy `main` to staging. Add releases = tag from `main`.
- **Native tooling**: aligns with GitHub Actions, branch protection, required checks, auto-merge.

Rejected: commit-to-main (no review surface), trunk-based (needs mature CI + flags + multiple committers), GitFlow (unneeded branches, confuses agents trained on "PR against main").

## Skills

Invoke by name; they encode the conventions. Do not improvise manually.

| Step                                      | Skill              |
| ----------------------------------------- | ------------------ |
| Cut branch from up-to-date `main`         | `git-branch`       |
| Turn working tree into atomic commits     | `git-commit`       |
| Push branch, open draft PR against `main` | `git-pull-request` |

## Hard rules

- **Never** commit directly to `main`. Branch first via `git-branch`.
- **Never** merge own PR without explicit human approval.
- **Never** use `--no-verify`, `--force`, `git reset --hard`, or any hook/history bypass.
- **One logical change per branch.** No drive-by cleanup. Scope creep → stop, start new branch.
- **Conventional Commits** for commit subjects + PR titles. Types: `feat | fix | chore | docs | refactor | test | perf | ci | build`. Subject ≤ 72 chars including `type(scope):` prefix.
- **Branch names** match `^(feat|fix|chore|docs|refactor|test|perf|ci|build)/[a-z0-9][a-z0-9-]{1,39}$`.
- **Draft PR on first push.** Promote to ready only when CI green + user approves.

## Merge policy

- Squash merge only. Merge + rebase merges disabled on `main`.
- Branch auto-deleted on merge. Do not reuse.
- Linear history on `main`. No merge commits, no merge-back loops. Rebase feature branch if fast-forward blocked.
- Squashed commit message follows Conventional Commits — typically PR title + body from description.

## Guardrail layers

| Layer           | Mechanism                                       | Enforces                                                                   |
| --------------- | ----------------------------------------------- | -------------------------------------------------------------------------- |
| **Server-side** | GitHub branch protection on `main`              | PR required, linear history, required status checks, no force-push/delete  |
| **Client-side** | `lefthook.yml` + commitlint                     | Commit format, pre-commit `ultracite fix`/`check`, pre-push branch + build |
| **Agent-facing**| `.claude/hooks/block-dangerous-git.sh` + rules  | Blocks push-to-main, `--no-verify`, force push, hard reset, bad branches   |

## Resolved decisions

| Setting                           | Value                                                             |
| --------------------------------- | ----------------------------------------------------------------- |
| Default branch                    | `main`                                                            |
| Merge strategy                    | Squash only                                                       |
| Branch auto-delete on merge       | enabled                                                           |
| Linear history on `main`          | enforced                                                          |
| Required approvals on `main`      | 0 (solo; re-evaluate at second contributor)                       |
| Required status checks            | `lint`, `check-types`, `build` with `strict: true`                |
| Admin enforcement                 | on                                                                |
| Force push / deletion of `main`   | blocked                                                           |
| Commit-message convention         | Conventional Commits v1.0.0, enforced by commitlint               |
| Allowed commit types              | `feat, fix, chore, docs, refactor, test, perf, ci, build`         |
| Subject length cap                | 72 chars including `type(scope):` prefix                          |
| Branch naming regex               | see Hard rules                                                    |
| PR target                         | `main` only                                                       |
| PR draft policy                   | Draft on first push; ready only when CI green + user approves     |
| PR template                       | `.github/pull_request_template.md`                                |
| Code owners                       | `.github/CODEOWNERS` (catch-all `* @liljamesjohn`)                |
| Dependency updates                | Dependabot weekly, npm + actions, minor+patch grouped             |
| Secret scanning / push protection | deferred (requires GitHub Advanced Security on private repos)     |

## Quick decision table

| You want to…                        | Use                 |
| ----------------------------------- | ------------------- |
| Start new task, bug fix, or chore   | `git-branch`        |
| Commit or checkpoint work           | `git-commit`        |
| Open draft PR for review            | `git-pull-request`  |
