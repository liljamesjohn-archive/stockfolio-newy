# Stockfolio — Agent Instructions

This file is the entry point for AI coding agents working on this repo. It loads the project's rule files and points at supporting docs. Keep it short; put detailed rules in `.claude/rules/`.

## Rules (auto-loaded)

These files are imported into context on every session. Follow them at all times.

- @.claude/rules/github-workflow.md
  **Branching, commits, PRs.** One long-lived `main`, short-lived feature branches, every change lands via draft PR. Defines the `git-branch` → `git-commit` → `git-pr` skill chain and the hard rules (never push to `main`, never merge own PR, no `--no-verify`, etc.).

- @.claude/rules/ultracite.md
  **Code standards.** Ultracite/Biome-enforced style, type-safety, React/JSX, async, security, performance, and framework-specific guidance. Run `pnpm dlx ultracite fix` before committing.

## When to consult which rule

| Situation                                          | Consult                         |
| -------------------------------------------------- | ------------------------------- |
| Starting a task, branching, committing, opening PR | `github-workflow.md`            |
| Writing or editing TS/JS/React/CSS                 | `ultracite.md`                  |
| Unsure if a change is in scope or too broad        | `.claude/rules/engineering-guardrails.md` |
| Request is ambiguous                               | `.claude/rules/think-before-coding.md`    |
| Tempted to add abstraction/config "for later"      | `.claude/rules/simplicity-first.md`       |
| Editing existing code for a bug fix                | `.claude/rules/surgical-changes.md`       |
| Need to define proof-of-correctness                | `.claude/rules/goal-driven-execution.md`  |

The four `.claude/rules/*` entries above are not auto-loaded — read them on demand when the situation applies.

## Supporting docs

- [`docs/git-workflow-proposal.md`](./docs/git-workflow-proposal.md) — why GitHub Flow was chosen.
- [`docs/git-workflow-implementation.md`](./docs/git-workflow-implementation.md) — phased rollout plan for the workflow.

## Skills for git operations

Prefer these over running raw `git`/`gh` commands:

| Task                                | Skill         |
| ----------------------------------- | ------------- |
| Create a new feature branch         | `git-branch`  |
| Turn working-tree changes into commits | `git-commit` |
| Push branch and open draft PR       | `git-pr`      |

Each skill encodes the conventions from `github-workflow.md`. Invoke by name instead of scripting the steps manually.
