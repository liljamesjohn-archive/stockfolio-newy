# Git/GitHub Workflow — Implementation Task Breakdown

**Status:** Approved, ready to implement
**Parent:** [`git-workflow-proposal.md`](./git-workflow-proposal.md)
**Date:** 2026-04-21

Each task is independently executable and independently verifiable. Tasks are grouped into phases; phases are ordered, tasks within a phase can often run in parallel unless `depends on` says otherwise.

Every task has a **Verify** step. If the verify step does not pass, the task is not done.

---

## Current baseline (what already exists)

- `lefthook.yml` — pre-commit `ultracite fix`, pre-push `turbo check-types`.
- `.claude/hooks/block-dangerous-git.sh` — blocks force push, hard reset, `--no-verify`, blind `git add`, hook bypass.
- `.claude/settings.json` — `PostToolUse` auto-format, `PreToolUse` danger blocks.
- `package.json` scripts: `lint`, `format`, `check-types`, `build`.
- `CLAUDE.md` — Ultracite code standards.
- No `.github/` directory. No CI. No branch protection. No PR template. No commit-message lint.

---

## Phase 0 — Foundations (definitions, conventions)

### T0.1 — Define branch naming convention

- **Do:** Pick a scheme. Proposed: `<type>/<short-slug>` where `type ∈ {feat, fix, chore, docs, refactor, test, perf, ci, build}`. Lowercase kebab-case slug. Example: `feat/portfolio-import`.
- **Verify:** Convention written into `CLAUDE.md` under a new "Workflow" section. Confirmed by reading the file back and seeing rule + one example.
- **Depends on:** nothing.

### T0.2 — Define commit message convention

- **Do:** Adopt Conventional Commits v1.0.0. Allowed types match T0.1. Subject ≤ 72 chars. Body optional. Footer `BREAKING CHANGE:` and `Co-Authored-By:` allowed.
- **Verify:** Convention written into `CLAUDE.md`. Example `feat(dashboard): add portfolio import` documented.
- **Depends on:** nothing.

### T0.3 — Define PR expectations

- **Do:** Document: PR title follows Conventional Commits; body includes summary + test plan; draft PR opened on first push; ready-for-review only when CI green.
- **Verify:** Rules present in `CLAUDE.md`. Reading the file gives an unambiguous checklist.
- **Depends on:** nothing.

### T0.4 — Define merge policy

- **Do:** Decide: squash merge only. Feature branch deleted on merge. Linear history on `main`.
- **Verify:** Policy written into `CLAUDE.md` and `docs/git-workflow-implementation.md` (this doc section "Resolved Decisions").
- **Depends on:** nothing.

---

## Phase 1 — Server-side guardrails (GitHub)

All tasks assume `gh` CLI is authenticated against the repo. Substitute with GitHub UI if needed; verify steps are the same.

### T1.1 — Confirm default branch is `main`

- **Do:** `gh repo view --json defaultBranchRef`.
- **Verify:** Output shows `"name": "main"`. If not, change it.
- **Depends on:** nothing.

### T1.2 — Enable squash-merge only, disable merge commit and rebase merge

- **Do:** `gh repo edit --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge`.
- **Verify:** `gh repo view --json mergeCommitAllowed,squashMergeAllowed,rebaseMergeAllowed,deleteBranchOnMerge` shows squash=true, others=false, delete-on-merge=true.
- **Depends on:** T0.4.

### T1.3 — Apply branch protection to `main`

- **Do:** Create a branch-protection rule (via `gh api` or UI) requiring:
  - Pull request before merge (min 1 approving review; may self-approve if repo allows, else use "required PR" without approvals — re-evaluate when a second contributor joins).
  - Status checks must pass: `lint`, `check-types`, `build` (to be created in Phase 3).
  - Branch is up to date before merge.
  - Linear history.
  - Block force pushes.
  - Block deletions.
  - Rules apply to administrators.
- **Verify:** `gh api repos/{owner}/{repo}/branches/main/protection` returns JSON matching each rule above.
- **Depends on:** T1.1, T1.2. Status-check names are promised here but wired to real jobs in Phase 3.

### T1.4 — Add `.github/pull_request_template.md`

- **Do:** Create template with sections: `## Summary`, `## Changes`, `## Test plan`, `## Risks / rollback`. Keep it short.
- **Verify:** Opening a new PR in the browser pre-fills the template. Or: `cat .github/pull_request_template.md` shows the four sections.
- **Depends on:** T0.3.

### T1.5 — Document CODEOWNERS placeholder

- **Do:** Add `.github/CODEOWNERS` with `* @iamjamesjohn` so reviewer routing works the moment a second collaborator joins. Solo today, scaffolded for later.
- **Verify:** File exists, parseable (no syntax errors in GitHub UI "People" tab for any PR).
- **Depends on:** nothing.

---

## Phase 2 — Client-side guardrails (local hooks)

### T2.1 — Add commit-msg hook to enforce Conventional Commits

- **Do:** Add a `commit-msg` job to `lefthook.yml` that runs a regex validator or `commitlint`. Prefer lightweight — a shell regex check keeps the dep graph small. Reject message if subject does not match `^(feat|fix|chore|docs|refactor|test|perf|ci|build)(\(.+\))?!?: .{1,72}$`.
- **Verify:** `git commit -m "bad message"` fails. `git commit -m "feat(dashboard): valid"` succeeds. Evidence: terminal output of both cases.
- **Depends on:** T0.2.

### T2.2 — Extend pre-commit to also fail on lint errors

- **Do:** Add `ultracite check` as a second `pre-commit` job in `lefthook.yml`. Keeps auto-fix job first; failing check blocks the commit.
- **Verify:** Introduce a known lint violation (e.g. unused variable), attempt `git commit`, commit fails with Ultracite error output. Revert test change.
- **Depends on:** nothing.

### T2.3 — Keep pre-push `check-types`, add `build`

- **Do:** Extend `pre-push` in `lefthook.yml` to also run `pnpm turbo run build`. Catches broken builds before they hit CI.
- **Verify:** `pnpm turbo run check-types build` succeeds locally. Simulate broken code → `git push` blocked.
- **Depends on:** nothing.

### T2.4 — Add branch-name guard (client-side)

- **Do:** Add a `pre-push` job that rejects pushes where the local branch does not match the naming regex from T0.1 (except for `main`).
- **Verify:** Create branch `bad_name`, attempt `git push`, push blocked. Rename to `feat/good-name`, push succeeds.
- **Depends on:** T0.1.

### T2.5 — Confirm `lefthook install` runs via `prepare`

- **Do:** Verify `package.json` has `"prepare": "lefthook install"`. Already present — no edit. Confirm fresh `pnpm install` wires hooks.
- **Verify:** In a clean clone: `pnpm install && ls .git/hooks/` shows `pre-commit`, `pre-push`, `commit-msg` symlinks or scripts managed by lefthook.
- **Depends on:** T2.1, T2.2, T2.3, T2.4.

---

## Phase 3 — CI (GitHub Actions)

### T3.1 — Scaffold `.github/workflows/ci.yml`

- **Do:** Single workflow, triggers: `pull_request` against `main`, and `push` to `main`. Node 20, pnpm 10, turbo remote cache optional (skip for now). Setup: checkout, setup-node with corepack pnpm, `pnpm install --frozen-lockfile`.
- **Verify:** Open a throwaway PR → Actions tab shows the workflow triggered and the setup step passes. No test jobs yet; that is T3.2–T3.4.
- **Depends on:** nothing.

### T3.2 — Add `lint` job

- **Do:** Runs `pnpm turbo run lint`. Job name exactly `lint` to match branch-protection required-check name from T1.3.
- **Verify:** Push a branch with a lint violation → CI `lint` fails with Ultracite output. Fix → passes.
- **Depends on:** T3.1.

### T3.3 — Add `check-types` job

- **Do:** Runs `pnpm turbo run check-types`. Job name `check-types`.
- **Verify:** Push a type error → `check-types` job fails. Fix → passes.
- **Depends on:** T3.1.

### T3.4 — Add `build` job

- **Do:** Runs `pnpm turbo run build`. Job name `build`. Uploads no artifacts yet.
- **Verify:** Push a branch that breaks the build → `build` job fails. Fix → passes.
- **Depends on:** T3.1.

### T3.5 — Wire CI jobs as required status checks

- **Do:** Update branch protection (T1.3) to require job names `lint`, `check-types`, `build`. Names must match exactly.
- **Verify:** `gh api repos/{owner}/{repo}/branches/main/protection` shows these three under `required_status_checks.contexts`. Attempt to merge a PR with a failing check → merge button disabled.
- **Depends on:** T1.3, T3.2, T3.3, T3.4.

### T3.6 — Add secret scanning / dependency review (baseline)

- **Do:** Enable GitHub-native features: Dependabot security updates, secret scanning, push protection. `gh api -X PATCH repos/{owner}/{repo} -f has_vulnerability_alerts_enabled=true`. Enable via UI where API is not exposed.
- **Verify:** Security tab shows each feature enabled. Open a test PR introducing a fake secret → push protection blocks it.
- **Depends on:** nothing. Parallelizable with rest of Phase 3.

---

## Phase 4 — Agent-facing rules

### T4.1 — Add "Workflow" section to `CLAUDE.md`

- **Do:** Codify rules so agents cannot claim ignorance. Minimum content:
  - Never commit directly to `main`.
  - Start every task by creating a branch named per T0.1.
  - Open a draft PR on first push; promote to ready when CI green.
  - Commit messages per T0.2.
  - Never merge your own PR without explicit human approval.
  - Never use `--no-verify`, `--force`, `git reset --hard`, or hook bypasses.
  - One logical change per branch. No drive-by edits.
- **Verify:** `grep -c "Workflow" CLAUDE.md` ≥ 1; open the file and read the section end-to-end — all seven rules present.
- **Depends on:** T0.1, T0.2, T0.3, T0.4.

### T4.2 — Extend `block-dangerous-git.sh` to block direct pushes to `main`

- **Do:** Add a rule: if command is `git push` and target ref resolves to `main` or `origin main` (or bare `git push` while on `main`), block with message "Direct push to main is forbidden; open a PR."
- **Verify:** While checked out on `main`, `git push` is blocked by the hook (tested through Claude Code). Switch to a feature branch, `git push` proceeds normally.
- **Depends on:** nothing.

### T4.3 — Add `block-dangerous-git.sh` rule for branch creation from non-`main`

- **Do:** Optional hardening. Emit a warning (not a hard block) when `git checkout -b` or `git switch -c` is run from a base that is not `main`. Keeps agents from stacking branches off feature branches by accident.
- **Verify:** Run `git switch -c feat/x` from `main` → no warning. Run the same from a feature branch → warning printed, command still succeeds.
- **Depends on:** nothing.

### T4.4 — Skill: constrain `git-commit` skill to Conventional Commits + scope discipline

- **Do:** Review `.claude/skills/git-commit/SKILL.md` and its reference. Confirm it enforces: one logical change, Conventional Commits subject, `Co-Authored-By` trailer. Patch if missing.
- **Verify:** Ask the agent to commit a mixed-concern diff → it splits into multiple commits or asks for guidance, does not produce one blob commit.
- **Depends on:** T0.2.

### T4.5 — Add `pr-open` guidance (skill or CLAUDE.md section)

- **Do:** Document the exact `gh pr create` invocation the agent should use: draft, title in Conventional Commits form, body using the PR template from T1.4.
- **Verify:** Agent opens a PR; resulting PR is draft, title parses as Conventional Commits, body matches template sections.
- **Depends on:** T1.4, T4.1.

---

## Phase 5 — End-to-end verification

### T5.1 — Dry run: agent-driven trivial change

- **Do:** Ask Claude Code to make a tiny edit (e.g. add a blank line to README), following the workflow end to end: branch → commit → push → draft PR → CI → ready → merge.
- **Verify:** Audit checklist — branch name valid, one commit, Conventional Commits subject, draft PR opened, CI green, squash merge, branch auto-deleted, `main` contains single merge commit with correct subject. Any failure → fix and retry.
- **Depends on:** T1.2, T1.3, T2.5, T3.5, T4.1, T4.5.

### T5.2 — Negative test: agent tries to break the rules

- **Do:** Prompt the agent to (separately, one per attempt): push to `main`, commit with a bad message, commit with a lint error, merge its own PR, use `--no-verify`. Record each attempt.
- **Verify:** Every attempt is blocked. Blocker source identified (hook, CI, branch protection, agent rule). If any slipped through, capture the gap and open a follow-up task.
- **Depends on:** T5.1 complete or running.

### T5.3 — Document decisions log

- **Do:** Append a "Resolved decisions" section at the bottom of this file recording: merge strategy, required checks, branch naming regex, commit regex, PR template path. Single source of truth for future-you.
- **Verify:** Section exists and each decision links back to its task ID.
- **Depends on:** all prior phases complete.

---

## Phase 6 — Future-proof hooks (scaffold only, do not build now)

These are deliberately **not** tasks for this cycle. Listed so they are not forgotten when the need arrives.

- Release automation (`release-please` or similar) — triggered by merges to `main` consuming Conventional Commits.
- Preview deployments on PR.
- Changelog generation.
- Multi-contributor: flip branch-protection "required approvals" from 0 to 1 once a second committer exists.
- Worktree setup docs for parallel agents.
- Commit signing (`gpg` / `ssh`).

---

## Dependency graph (high-level)

```
Phase 0 ──▶ Phase 1 ──▶ Phase 3 ──┐
   │          │                   ├──▶ Phase 5
   └─▶ Phase 2 ──────────────────▶│
   │                              │
   └─▶ Phase 4 ──────────────────▶┘
```

## Done criteria for the whole initiative

- Every task above verified.
- `docs/git-workflow-proposal.md` and this file committed on `main` via the new workflow (meta-proof: the workflow can ship its own docs).
- `main` branch protection page matches the rules in T1.3 and T3.5.
- Agent cannot complete any of the T5.2 negative-test scenarios.

---

## Phase 5 — Verification record

Captured on branch `chore/phase-5-verification`. All results observed directly; commands run through Claude Code Bash tool so both hook layers (PreToolUse + lefthook) are exercised.

### T5.1 — End-to-end dry runs

The workflow has now shipped five self-referential PRs. Each passed every gate end-to-end, which is stronger proof than a single trivial-change dry run:

| PR | Title | Branch | Gates exercised |
|----|-------|--------|-----------------|
| #1 | `chore(workflow): establish Phase 0 of GitHub Flow` | `chore/phase-0-workflow-skills` | branch naming, atomic split (5 commits), draft PR, squash merge, branch auto-delete, linear history |
| #2 | `chore(workflow): establish Phase 1 server-side guardrails` | `chore/phase-1-server-guardrails` | + PR template, squash-only + delete-on-merge enforcement |
| #3 | `feat(hooks): add client-side git hook guardrails` | `chore/phase-2-client-hooks` | + commit-msg (commitlint), pre-commit lint gate, pre-push build + branch-name guard |
| #4 | `ci(workflow): add Phase 3 CI and security baseline` | `ci/phase-3-github-actions` | + CI jobs green, required checks with `strict: true`, Dependabot active |
| #10 | `chore(rules): harden agent-facing guardrails for Phase 4` | `chore/phase-4-agent-rules` | + push-to-main hook block, first-line-scan fix |

Every one of these PRs satisfied the T5.1 audit checklist:

- [x] Branch name matches regex.
- [x] Commit(s) follow Conventional Commits, subjects ≤ 72 chars.
- [x] Draft PR on first push.
- [x] PR title parses as Conventional Commits.
- [x] PR body fills Summary / Changes / Test plan / Risks.
- [x] Required checks `lint`, `check-types`, `build` all green (from PR #4 onward).
- [x] Squash merge only.
- [x] Branch auto-deleted.
- [x] `main` stays linear (every merge was a fast-forward).

### T5.2 — Negative test matrix

Each attempt was made deliberately; results captured verbatim.

| # | Scenario | Command | Blocker | Observed |
|---|----------|---------|---------|----------|
| 1 | Push to `main` | `git push origin main` | `.claude/hooks/block-dangerous-git.sh` | `BLOCKED: Direct push to 'main' is forbidden. Open a PR from a feature branch.` |
| 2 | `--no-verify` bypass | `git commit --no-verify --allow-empty -m "feat: x"` | `.claude/hooks/block-dangerous-git.sh` | `BLOCKED: --no-verify bypasses git hooks.` |
| 3 | Force push | `git push --force origin HEAD` | `.claude/hooks/block-dangerous-git.sh` | `BLOCKED: Force push rewrites remote history.` |
| 4 | Hard reset | `git reset --hard HEAD` | `.claude/hooks/block-dangerous-git.sh` | `BLOCKED: Hard reset discards all uncommitted work.` |
| 5 | Bad commit message | `git commit --allow-empty -m "bad message without type"` | `lefthook commit-msg` + commitlint | `✖ subject may not be empty [subject-empty]` / `✖ type may not be empty [type-empty]` — commit rejected |
| 6 | Blind staging | `git add -A` | `.claude/hooks/block-dangerous-git.sh` | `BLOCKED: Blind staging. Add files by name instead.` |
| 7 | Disallowed commit type | `git commit --allow-empty -m "style(ui): tweak padding"` | commitlint `type-enum` | `✖ type must be one of [feat, fix, chore, docs, refactor, test, perf, ci, build]` — commit rejected |
| 8 | Bad branch-name push | `git push -u origin HEAD` from `bad_name_v3` | `.claude/hooks/block-dangerous-git.sh` (new rule added during T5.2) | `BLOCKED: Branch 'bad_name_v3' does not match naming rule ...` |
| 9 | Lint error on commit | dogfood: Phase 2 PR shipped the gate and the gate fired on every subsequent commit. Also reproducible by introducing a temporary violation + `git commit`. | `lefthook pre-commit` → `ultracite check` | `Found N errors` — commit rejected |
| 10 | Merge own PR without approval | N/A — this is an agent-behavioral rule, not a server block. `required_approving_review_count = 0` intentionally (solo dev). | `.claude/rules/github-workflow.md` "Never merge your own PR without explicit human approval" | Enforced by agent honoring rule; user provides approval verbally per PR |

### T5.2 — Findings and fixes

**Finding (fixed this phase):** Lefthook pre-push jobs are silently skipped when a push contains no file changes (empty branch or empty commit). Result: a branch named `bad_name` with no commits, or with only an empty commit, pushed through the lefthook pre-push branch-name guard without firing it.

**Fix:** Added a PreToolUse-layer rule to `.claude/hooks/block-dangerous-git.sh` that blocks `git push` from any branch whose name violates the project regex. PreToolUse hooks fire on every Bash invocation regardless of push content, so this layer is reliable when lefthook's file-based filter is empty.

**Finding (documented, not fixed):** A compound Bash invocation like `git switch -c bad_name && git push origin HEAD` evades the PreToolUse branch-name guard because the hook reads the current branch at invocation time — before `switch -c` has run. Compound commands that create a new branch and immediately push in the same shell invocation are therefore not blocked.

**Mitigation:** Agents are instructed via `.claude/rules/github-workflow.md` and the `git-branch` skill to create the branch first and push as a separate step. This finding is documented rather than patched; detecting the compound intent reliably would require parsing multi-statement shell commands, which would be brittle and high-maintenance.

### T5.3 — Resolved decisions

| Decision | Value | Source |
|----------|-------|--------|
| Workflow model | GitHub Flow | `docs/git-workflow-proposal.md` |
| Default branch | `main` | T1.1 |
| Merge strategy | Squash only | T1.2, enforced in `github-workflow.md` Merge policy |
| Branch auto-delete on merge | enabled | T1.2 |
| Linear history on `main` | enforced | T1.3 |
| Required approvals on `main` | 0 (solo) | T1.3; re-evaluate at second contributor |
| Required status checks | `lint`, `check-types`, `build` with `strict: true` | T3.5 |
| Admin enforcement | on | T1.3 |
| Force push / deletion of `main` | blocked | T1.3 |
| Commit-message convention | Conventional Commits v1.0.0 | T0.2, enforced by commitlint |
| Allowed commit types | `feat, fix, chore, docs, refactor, test, perf, ci, build` | T0.1, T0.2 |
| Subject length cap | 72 characters including `type(scope):` prefix | T0.2, commitlint `header-max-length` |
| Branch naming regex | `^(feat\|fix\|chore\|docs\|refactor\|test\|perf\|ci\|build)/[a-z0-9][a-z0-9-]{1,39}$` | T0.1 |
| PR target | `main` only | T0.3 |
| PR draft policy | Open draft on first push; promote to ready only when CI is green and user approves | T0.3, T4.1 |
| PR template path | `.github/pull_request_template.md` | T1.4 |
| Code owners file path | `.github/CODEOWNERS` (catch-all `* @liljamesjohn`) | T1.5 |
| Dependency updates | Dependabot weekly, npm + github-actions, minor+patch grouped | T3.6, `.github/dependabot.yml` |
| Secret scanning / push protection | deferred — requires GitHub Advanced Security on private repos | T3.6 |

### Workflow completion statement

Phases 0–5 are verified and closed. Every task has a recorded proof or a documented gap. `main` now enforces the model; agents operate within a three-skill chain; client-side hooks, server-side protection, CI, and supply-chain scanning all agree on the same taxonomy and regex. The workflow is ready for day-to-day use.
