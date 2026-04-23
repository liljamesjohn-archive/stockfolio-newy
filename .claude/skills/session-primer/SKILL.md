---
name: session-primer
description: Prime a fresh session with up-to-date context on the current repository — recent commits, tech stack, dependencies, and high-level architecture — so the agent can start high-value engineering work immediately and avoid hallucinating about the project. Use at the start of any new session in an unfamiliar or long-paused codebase, or whenever the user says "get up to speed", "prime the session", "what's this repo", "catch up on recent changes", "orient yourself", or opens a project you haven't touched in a while. Also use proactively when the user's first request is substantive engineering work (refactors, new features, bug hunts) in a repo you lack recent context on.
model: sonnet
---

# Session Primer

Goal: in one pass, build enough grounded understanding of the current repo to respond accurately without guessing. Cheaper to spend 30 seconds orienting than to hallucinate a file path or invent a framework.

Work through the four passes below in order. Run independent commands in parallel. Keep the final summary short — this is context for you, not a report for the user.

## 1. Recent history (10-15 commits)

Detect the merge workflow first, because it changes how to read the log:

```bash
git log --merges -n 5 --pretty=format:'%s'
```

- **Output is empty or very sparse** → squash-merge or rebase workflow. Each commit on the default branch is typically one merged PR. Use:
  ```bash
  git log -n 15 --pretty=format:'%h %s' --no-merges
  ```
  PR numbers usually appear as `(#123)` suffixes in the subject — treat each line as one merged change.

- **Merge commits present** (e.g. `Merge pull request #...`) → traditional merge workflow. Use `--first-parent` to see PR-level history without per-commit noise:
  ```bash
  git log --first-parent -n 15 --pretty=format:'%h %s'
  ```

Also capture the current branch and whether the tree is clean:

```bash
git status --short --branch
```

What to extract: themes of recent work (feature areas touched, refactors in progress), anything mid-flight on the current branch, and the Conventional Commits prefixes in use (`feat`, `fix`, `chore`, etc.) so your own commits match.

## 2. Tech stack and dependencies

Probe manifests in priority order. Read the **first one that exists** thoroughly; glance at others only if the project is polyglot.

| Manifest | Ecosystem | What to read |
|---|---|---|
| `package.json` (+ `pnpm-workspace.yaml`, `turbo.json`, `nx.json`) | Node / TS | `name`, `scripts`, `dependencies`, `devDependencies`, `packageManager`, `workspaces` |
| `pyproject.toml` / `requirements.txt` / `setup.py` | Python | project name, deps, build-system, tool configs (ruff, mypy, pytest) |
| `Cargo.toml` | Rust | `[package]`, `[dependencies]`, `[workspace]` members |
| `go.mod` | Go | module path, Go version, `require` block |
| `Gemfile` / `*.gemspec` | Ruby | gems, Ruby version |
| `composer.json` | PHP | deps, autoload paths |
| `pubspec.yaml` | Dart / Flutter | deps, Flutter version |
| `build.gradle(.kts)` / `pom.xml` | JVM | plugins, deps |
| `mix.exs` | Elixir | deps, OTP app name |

Fallback if none exist: treat as a scripts/docs/infra repo and skip this pass.

For monorepos (pnpm/yarn/npm workspaces, Turborepo, Nx, Cargo workspaces), list the workspace packages — knowing the package boundaries prevents cross-package mistakes later.

Record: language(s), framework(s), package manager, test runner, lint/format tools, and the handful of scripts you'll likely invoke (`dev`, `build`, `test`, `lint`, `typecheck`).

## 3. Project shape

One shallow directory listing beats ten guesses:

```bash
ls -la
```

Then read, if present:

- `README.md` — skim for purpose, setup commands, architectural notes
- `AGENTS.md` / `AGENTS.md` — agent-specific instructions (already in context if loaded, but check for nested ones)
- `docs/` top level — list contents; read files that look load-bearing (`architecture.md`, `deployment.md`, `git-workflow.md`, etc.)
- `.github/workflows/` — list CI jobs; tells you what "green" means
- Top-level config files — `tsconfig.json`, `vite.config.*`, `next.config.*`, `vercel.json`, `supabase/`, `Dockerfile`, `docker-compose.*`, `.env.example`

Identify the entry points: for a web app, the route/page root; for a CLI, the binary; for a library, the public export surface. You don't need to read them yet — just know where they live.

## 4. Synthesize

Hold (in your head, not a file) a compact model:

- **What this project is** — one sentence
- **Stack** — language, framework, package manager, notable libs
- **Recent trajectory** — what the last 10-15 commits have been working on
- **Branch state** — current branch, clean/dirty, what's mid-flight
- **Conventions** — commit style, test/lint commands, any rules from AGENTS.md / AGENTS.md

Only surface this to the user if they asked for an orientation. Otherwise keep it internal and use it to answer their actual question accurately.

## When to re-prime

- User switches branches or pulls significant new work
- Conversation has been paused long enough that your cached understanding may be stale
- You're about to make non-trivial changes in an area you haven't touched this session

A fresh `git log -n 5` and `git status` is usually enough for a top-up — no need to rerun the full pass.

## Anti-patterns

- Don't produce a long written report unless the user asked for one. This skill's output is *your* grounding, not a deliverable.
- Don't read every file in `src/`. Directory listings + manifests + README give you the map; read specific files on demand.
- Don't assume Node just because `node_modules/` exists — check the manifest. A repo can be primarily Python with a small JS toolchain, or vice versa.
- Don't skip the merge-style detection. Reading squash-merged commits as if they were merge commits (or vice versa) leads to miscounting recent work.
