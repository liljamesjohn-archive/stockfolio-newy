# Git/GitHub Workflow Proposal

**Status:** Proposal
**Date:** 2026-04-21
**Scope:** Solo developer using agentic software development (e.g. Claude Code)

---

## 1. Problem

A solo developer working with AI coding agents needs a workflow that is:

- **Simple** — low ceremony, low cognitive load, one path to production.
- **Structured** — predictable steps so both human and agent follow the same rules.
- **Safe** — guardrails prevent the agent from bypassing review, mixing unrelated work, or shipping broken code.
- **Scalable** — adapts to a second contributor, a staging environment, or release trains without being rewritten.

Pure "commit to main" is too loose for agents that can run unattended. Heavyweight models (GitFlow, release branches) add ceremony a solo operator does not need.

## 2. Options considered

| Workflow                    | Long-lived branches        | PR gate     | Fit for solo + agents                                            |
| --------------------------- | -------------------------- | ----------- | ---------------------------------------------------------------- |
| **Centralized / commit-to-main** | `main` only           | None        | Simplest, but no agent safety net. No review surface.            |
| **GitHub Flow**             | `main` only                | Required    | Short-lived feature branches → PR → merge. Clean audit trail.    |
| **Trunk-Based Development** | `main` only                | Optional    | Optimized for many-devs-per-day + feature flags + heavy CI. Overkill solo. |
| **GitFlow**                 | `main`, `develop`, release, hotfix | Required | Release-train complexity, ceremony tax, agent confusion risk.   |

## 3. Recommendation: **GitHub Flow**

One long-lived branch (`main`). Every change — human or agent — lands via a short-lived branch and a pull request.

### Why it wins here

- **One mental model.** Branch → commit → PR → merge → deploy. Nothing else.
- **PR is the guardrail.** Agent-authored work gets a forced review surface: the diff, the CI run, the human approval. No commit reaches `main` without passing through it.
- **Traceability for free.** Every change ties to a PR with title, description, CI evidence, and merge commit. Git history tells the story.
- **Scales without migration.** Add a collaborator → same flow. Add staging → deploy from a tag or env-gated branch. Add releases → cut a tag from `main`. None of these require changing the model.
- **Tool alignment.** Matches GitHub's native features (Actions, branch protection, required checks, auto-merge, Copilot/Claude Code PR flows) without workarounds.

### Why not the others

- **Commit-to-main**: no review surface, no CI gate before merge, no rollback granularity. Unsafe for unattended agents.
- **Trunk-based**: assumes mature CI, feature flags, and multiple committers. The investment is not justified for one person.
- **GitFlow**: adds `develop` and release branches that no solo project ships fast enough to need. Agents trained on "open PR against main" get confused when the target is `develop`.

## 4. Core principles

1. **`main` is always releasable.** CI green, deployable, no WIP.
2. **Every change goes through a PR.** No direct pushes to `main` — enforced, not advisory.
3. **One concern per branch.** One branch = one PR = one logical change. No drive-by cleanup.
4. **Branches are cheap and short-lived.** Hours to days, not weeks.
5. **CI is the gate, not the conscience.** Lint, typecheck, tests, and security checks run on every PR and must pass before merge.
6. **Squash merge by default.** `main` stays linear and readable; feature branches keep their messy history locally.
7. **Conventional Commits.** Machine-parseable messages enable automated changelogs and release tooling later.

## 5. Guardrails for AI agents

Agents are capable but not reliable. The workflow must assume an agent will:

- try to push to `main` directly,
- try to bundle unrelated changes,
- try to merge its own work without human review,
- try to skip failing hooks or checks.

The proposal therefore commits to three layers of enforcement:

1. **Server-side (GitHub).** Branch protection on `main`: require PR, require passing checks, block force pushes and direct pushes, require linear history.
2. **Client-side (local hooks).** Pre-commit formatting/linting and pre-push guards so problems surface before a PR is opened.
3. **Agent-facing rules (repo-level).** Instructions the agent is bound to follow: branch naming, commit format, scope discipline, "never bypass hooks," "never merge own PR without human approval."

Specific tools and hook configurations belong in the implementation doc, not here.

## 6. Future-proofing

The proposal is intentionally lean now but upgrades cleanly:

| Future need                  | Upgrade path, no rewrite                                         |
| ---------------------------- | ---------------------------------------------------------------- |
| Second contributor           | Same flow. Add CODEOWNERS for review routing.                    |
| Staging environment          | Deploy `main` to staging; promote by tag or env to production.   |
| Scheduled releases           | Cut release tags from `main`; optional short-lived release branches for hotfixes only. |
| Feature-flag rollouts        | Add flag service; flow does not change.                          |
| Automated changelogs / semver| Conventional Commits already in place; add release-please or similar. |
| Multiple parallel agents     | Git worktrees — one branch per agent, same PR gate.              |
| Hotfix pressure              | Same flow with an expedited review label; no new branch type.    |

## 7. Out of scope for this document

- Concrete branch-protection settings
- Hook scripts and tooling choices (Husky, Lefthook, pre-commit, etc.)
- CI workflow files
- Commit message linter configuration
- Agent rule files (`.claude/`, `CLAUDE.md` additions)
- Release automation

All of the above follow once this proposal is accepted.

## 8. Decision requested

Approve **GitHub Flow with enforced PR review and agent-facing guardrails** as the project's working model. On approval, a follow-up implementation document will specify the concrete settings, hooks, CI jobs, and agent rules needed to enforce it.
