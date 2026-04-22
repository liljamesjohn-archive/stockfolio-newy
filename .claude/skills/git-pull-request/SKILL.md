---
name: git-pull-request
description: >
  Push the current feature branch and open a draft pull request against `main`, using
  Conventional Commits for the title and a structured body. Use whenever the user asks
  to "open a PR", "create a pull request", "push and open PR", or once a branch's commits
  are ready for review. Never merges; never targets anything other than `main`.
---

# Open a Draft Pull Request

Keep it minimal. Draft by default. Promote to ready only when CI is green and the user approves.

## 1) Preflight

Run in parallel:

```bash
git status --short --branch
git rev-parse --abbrev-ref HEAD
git log --oneline origin/main..HEAD
gh auth status
```

Refuse to proceed if:

- current branch is `main` — PRs are never opened from `main`
- working tree is dirty — commit or stash first (use the `git-commit` skill)
- no commits ahead of `origin/main` — nothing to review
- `gh` is not authenticated — ask the user to run `gh auth login`

## 2) Push the branch

Set upstream on first push:

```bash
git push -u origin HEAD
```

If upstream already exists, a plain `git push` is fine. Never force-push from this skill.

## 3) Compose the PR

### Title

Must parse as Conventional Commits, same grammar as commit subjects:

```
<type>(<optional-scope>): <imperative summary>
```

- Prefer the **dominant commit's** type/scope.
- ≤ 72 chars.
- No trailing period.

### Body

Use this template verbatim. Fill every section. If a section does not apply, write `- N/A` with a one-line reason.

The shape below intentionally mirrors [`.github/pull_request_template.md`](../../../.github/pull_request_template.md) so PRs opened from the GitHub UI and PRs opened from this skill end up identical; keep them in sync when either changes.

```markdown
## Summary

- One to three bullets describing **why** this change exists and the user-visible outcome.

## Changes

- Bullet list of the notable edits, grouped by area when helpful.

## Test plan

- [ ] Concrete, runnable steps or commands that prove the change works.
- [ ] Include the negative/edge case if it materially matters.

## Risks / rollback

- Known risks, migration concerns, or "none" with a one-line justification.
- Rollback note if the change is not a pure revert.
```

Keep it short. Link to issues if any (`Refs #123`). Do **not** restate the diff.

## 4) Create the PR (draft)

Use a heredoc to preserve the body exactly:

```bash
gh pr create \
  --base main \
  --draft \
  --title "<conventional-commits title>" \
  --body "$(cat <<'EOF'
## Summary

- ...

## Changes

- ...

## Test plan

- [ ] ...

## Risks / rollback

- ...
EOF
)"
```

## 5) Report

Return to the user:

- PR URL (from `gh pr create` output)
- PR number
- draft status confirmed
- reminder: promote to "ready for review" only after CI is green and the user approves

## Guardrails

- Never merge from this skill. Merging is a human action.
- Never remove draft status automatically — the user decides when CI + review are satisfied.
- Never open a PR against a branch other than `main`.
- Never bundle unrelated commits into one PR; if the branch contains mixed concerns, stop and ask the user how to split.
- Never mark the PR ready, approve it, or request review on behalf of the user.
