# Git Workflow

This project follows **GitHub Flow**: one long-lived branch (`main`), short-lived feature branches, every change lands via pull request. See [`docs/git-workflow-proposal.md`](../../docs/git-workflow-proposal.md) and [`docs/git-workflow-implementation.md`](../../docs/git-workflow-implementation.md) for rationale and rollout plan.

## The three skills

Every unit of work flows through these skills, in order:

1. **`git-branch`** — cut a new branch from up-to-date `main`. Invoke at the start of any task, before editing.
2. **`git-commit`** — turn working-tree changes into atomic Conventional Commits. Invoke whenever a logical chunk is complete.
3. **`git-pr`** — push the branch and open a **draft** pull request against `main`. Invoke when commits are ready for review.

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

## Quick decision table

| You want to…                              | Invoke    |
| ----------------------------------------- | --------- |
| Start a new task / bug fix / chore        | `git-branch` |
| Checkpoint or wrap up working-tree edits  | `git-commit` |
| Request review on the branch              | `git-pr`  |