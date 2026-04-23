# Git Workflow

This project follows **GitHub Flow**: one long-lived branch (`main`), short-lived feature branches, every change — human or agent — lands via a pull request.

## Why this model

- **One mental model.** Branch → commit → PR → merge → deploy. Nothing else.
- **PR is the guardrail.** Agent-authored work gets a forced review surface: the diff, the CI run, the human approval. No commit reaches `main` without passing through it.
- **Traceability for free.** Every change ties to a PR with title, description, CI evidence, and merge commit.
- **Scales without migration.** Add a collaborator → same flow. Add staging → deploy from `main` to staging. Add releases → cut a tag from `main`.
- **Tool alignment.** Matches GitHub's native features (Actions, branch protection, required checks, auto-merge) without workarounds.

Rejected alternatives:

- **Commit-to-main** — no review surface, no CI gate before merge. Unsafe for unattended agents.
- **Trunk-based development** — assumes mature CI + feature flags + multiple committers. Not justified for one person.
- **GitFlow** — `develop` and release branches that a solo project never needs; agents trained on "PR against main" get confused when the target is `develop`.

## The three skills

Every unit of work flows through these skills, in order:

1. **`git-branch`** — cut a new branch from up-to-date `main`. Invoke at the start of any task, before editing.
2. **`git-commit`** — turn working-tree changes into atomic Conventional Commits. Invoke whenever a logical chunk is complete.
3. **`git-pull-request`** — push the branch and open a **draft** pull request against `main`. Invoke when commits are ready for review.

Do not improvise these steps manually. Invoke the skills; they encode the conventions.

## Hard rules

- **Never commit directly to `main`.** Always branch first via `git-branch`.
- **Never merge your own PR** without explicit human approval.
- **Never** use `--no-verify`, `--force`, `git reset --hard`, or any other hook/history bypass.
- **One logical change per branch.** No drive-by cleanup. If scope creeps, stop and start a new branch.
- **Conventional Commits** for commit subjects and PR titles. Type ∈ `feat | fix | chore | docs | refactor | test | perf | ci | build`. Subject ≤ 72 characters including the `type(scope):` prefix.
- **Branch names** match `^(feat|fix|chore|docs|refactor|test|perf|ci|build)/[a-z0-9][a-z0-9-]{1,39}$`.
- **Open a draft PR on the first push of a branch.** Promote to ready only when CI is green and the user approves.

## Merge policy

- **Squash merge only.** Merge commits and rebase merges are disabled on `main`.
- **Branch deleted on merge.** Feature branch is auto-removed once its PR merges; do not recreate or reuse it.
- **Linear history on `main`.** No merge commits, no merge-back loops. Rebase the feature branch onto `main` if the base has moved and fast-forward is blocked.
- The squashed commit message on `main` must follow Conventional Commits — typically the PR title, with body derived from the PR description.

## Guardrail layers

Three layers enforce the rules above; each catches what the next cannot.

| Layer           | Mechanism                                        | Enforces                                                                   |
| --------------- | ------------------------------------------------ | -------------------------------------------------------------------------- |
| **Server-side** | GitHub branch protection on `main`               | PR required, linear history, required status checks, no force-push/delete  |
| **Client-side** | `lefthook.yml` + commitlint                      | Commit format, pre-commit `ultracite fix`/`check`, pre-push branch + build |
| **Agent-facing**| `.claude/hooks/block-dangerous-git.sh` + rules   | Blocks push-to-main, `--no-verify`, force push, hard reset, bad branches   |



## Resolved decisions

Single source of truth for the workflow's configuration.

| Setting                           | Value                                                                  |
| --------------------------------- | ---------------------------------------------------------------------- |
| Default branch                    | `main`                                                                 |
| Merge strategy                    | Squash only                                                            |
| Branch auto-delete on merge       | enabled                                                                |
| Linear history on `main`          | enforced                                                               |
| Required approvals on `main`      | 0 (solo; re-evaluate at second contributor)                            |
| Required status checks            | `lint`, `check-types`, `build` with `strict: true`                     |
| Admin enforcement                 | on                                                                     |
| Force push / deletion of `main`   | blocked                                                                |
| Commit-message convention         | Conventional Commits v1.0.0, enforced by commitlint                    |
| Allowed commit types              | `feat, fix, chore, docs, refactor, test, perf, ci, build`              |
| Subject length cap                | 72 chars including `type(scope):` prefix                               |
| Branch naming regex               | see Hard rules above                                                   |
| PR target                         | `main` only                                                            |
| PR draft policy                   | Draft on first push; ready only when CI green and user approves        |
| PR template path                  | `.github/pull_request_template.md`                                     |
| Code owners file path             | `.github/CODEOWNERS` (catch-all `* @liljamesjohn`)                     |
| Dependency updates                | Dependabot weekly, npm + actions, minor+patch grouped                  |
| Secret scanning / push protection | deferred — requires GitHub Advanced Security on private repos          |

## Quick decision table

| You want to…                        | Use                 |
| ----------------------------------- | ------------------- |
| Start a new task, bug fix, or chore | `git-branch`        |
| Commit or checkpoint your work      | `git-commit`        |
| Open a draft PR for review          | `git-pull-request`  |
