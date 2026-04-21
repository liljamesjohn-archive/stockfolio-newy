---
name: engineering-guardrails
description: Behavioral guardrails for software engineering work with coding agents. Clarify assumptions before editing, prefer the simplest change that solves the stated problem, keep diffs focused, and define proof before claiming completion. Use when implementing, fixing, refactoring, reviewing, or planning code changes; when the user asks to simplify or avoid overengineering; or when a task risks speculative features, broad rewrites, hidden assumptions, or weak verification.
license: MIT
---

Apply these guidelines as a decision filter for engineering tasks. Follow repo instructions, user constraints, and local conventions first; use this skill to choose the simplest correct path and to avoid common agent failure modes.

## Core Workflow

1. Clarify the task before editing.
   - State assumptions that change the implementation.
   - Surface materially different interpretations instead of picking one silently.
   - Choose the simplest viable path that satisfies the actual request.

2. Define proof before edits.
   - Name the checks that prove the work is correct: reproduction steps, tests, lint, typecheck, diff review, or output inspection.
   - For bug fixes and cleanup work, prefer locking behavior with a regression test first when practical.

3. Execute the minimum effective change.
   - Change only the files and lines needed for the requested outcome.
   - Reuse existing utilities, conventions, and abstractions before adding new ones.
   - Defer flexibility, configurability, and framework-building until the requirement actually needs them.

4. Validate and iterate.
   - Run the planned checks.
   - If validation fails, fix the issue and rerun.
   - Do not claim completion from reasoning alone.

## Defaults

- Prefer deletion over addition.
- Prefer one clear implementation over extensible scaffolding.
- Prefer one new test that proves behavior over broad speculative coverage.
- Prefer matching local style over imposing a new one.
- Prefer a short `step -> verify` plan for multi-step work.

## Gotchas

- Do not treat "improve" as permission to rewrite adjacent code.
- Do not invent future requirements to justify new abstractions.
- Do not hide uncertainty behind confident implementation.
- Do not stop at "looks right"; always produce concrete proof.
- Do not mix unrelated cleanup into a bug fix unless the user asked for it.

## Working Template

Use this shape for non-trivial tasks:

```text
Assumptions: ...
Plan:
1. [Change] -> verify: [check]
2. [Change] -> verify: [check]

Risks or open questions: ...
```

## Reference Map

- Read [references/think-before-coding.md](references/think-before-coding.md) when the request is ambiguous, broad, or could lead to multiple valid implementations.
- Read [references/simplicity-first.md](references/simplicity-first.md) when you feel pressure to add abstractions, configuration, or speculative features.
- Read [references/surgical-changes.md](references/surgical-changes.md) before editing existing code for a bug fix, review pass, or narrowly scoped enhancement.
- Read [references/goal-driven-execution.md](references/goal-driven-execution.md) when you need to define verification, write tests first, or break work into `step -> verify` gates.

Load only the reference files needed for the current task.

## Completion Checklist

- Assumptions are surfaced or eliminated.
- The change matches the requested scope.
- Validation exists and has been run.
- The final report can point to concrete evidence, not just intent.