# Conventional Commits Reference

This file is the detailed reference for the `git-commit` skill. Keep `SKILL.md`
focused on workflow and decision-making; use this file for commit taxonomy,
message construction, and edge cases.

## Project convention vs upstream spec

Upstream Conventional Commits allows a breaking change to be indicated either by
`!` in the type/scope prefix **or** by a `BREAKING CHANGE:` footer.

This skill follows the stronger **project convention** from the existing
reference: when a change is breaking, include **both** markers unless the user
explicitly tells you the repository uses the upstream spec verbatim.

Example:

```text
feat(api)!: rename authentication endpoint

BREAKING CHANGE: `/auth/login` is now `/api/v2/auth`. Update all clients.
```

## Message anatomy

```text
<type>[optional scope]: <imperative subject>

- <why this change was necessary>

[optional footer(s)]
```

The body is always a bulleted list. Prefer bullets that cover, when useful:

- problem or constraint
- decision taken
- impact, migration note, or risk

## Subject rules

- imperative mood: `add`, `fix`, `remove`, `cache`, `rename`
- concise and specific
- **≤ 72 characters** including the `type(scope):` prefix — hard cap, do not exceed
- no trailing period
- avoid file names unless they matter to intent
- avoid repeating the type in prose
- prefer user or system impact over implementation trivia

Good:

- `fix(api): prevent token refresh logout loop`
- `feat(auth): enforce MFA on admin login`
- `perf(search): cache hot query results`

Weak:

- `fix: update auth files`
- `chore: changes`
- `feat: add stuff`

## Type selection

| Type       | Use when                                                   | Avoid when                             |
| ---------- | ---------------------------------------------------------- | -------------------------------------- |
| `feat`     | New user-visible capability or API surface                 | Pure refactors or internal cleanup     |
| `fix`      | Corrects a bug or broken behavior                          | New functionality                      |
| `refactor` | Internal code restructuring without behavior change        | Perf-only work or bug fixes            |
| `perf`     | Measurable or intentional performance improvement          | General cleanup                        |
| `docs`     | Documentation-only changes                                 | Code or config changed                 |
| `test`     | Adds or changes tests only                                 | Production code changed materially     |
| `chore`    | Tooling, config, dependency upkeep, repository maintenance | Use more specific types when available |
| `ci`       | CI/CD pipeline or automation config                        | Local dev tooling only                 |
| `build`    | Build system, bundling, packaging, generated build config  | General repo chores                    |
| `style`    | Formatting/whitespace only, no behavior change             | Any logic change                       |
| `revert`   | Reverts an earlier change                                  | New corrective implementation          |

### Fast decision rules

- If the system behaves differently for users because of a bug correction, use
  `fix`.
- If users or integrators gain a new capability, use `feat`.
- If you only changed structure, naming, or organization without changing
  behavior, use `refactor`.
- If the main value is speed or lower resource use, use `perf`.
- If multiple concerns exist, split into multiple commits whenever possible.

## Scope selection

Scopes are optional, but usually helpful.

Use a scope when it answers "where or what was affected?" in one short noun.

Prefer:

- monorepo package names: `ui`, `api`, `worker`, `docs`
- app domains: `auth`, `billing`, `search`, `dashboard`
- infrastructure areas: `ci`, `docker`, `deps`

Skip scope when the change is truly cross-cutting or the scope would be vague.

Good:

- `feat(ui): add inline validation states`
- `fix(auth): handle expired refresh tokens`
- `chore(deps): upgrade Next.js to 15.3`

Weak:

- `fix(stuff): ...`
- `feat(misc): ...`

## Body: explain why, not what

The diff already captures the mechanical edits. The body should explain what the
future reader cannot reliably recover from the code alone.

Use the body for:

- the problem being solved
- the product or operational constraint
- the reason a specific approach was chosen
- important tradeoffs
- migration notes for reviewers or operators

### Useful body templates

**Problem → decision**

```text
- Users were logged out after idle refresh windows expired silently.
- Handle the expired-token branch explicitly so the client can re-authenticate
  cleanly instead of appearing to fail at random.
```

**Constraint → approach → impact**

```text
- Alpha Vantage rate limits were causing bursts of 429s during market open.
- Cache hot quote requests briefly to smooth spikes and keep the dashboard
  responsive under the provider limit.
```

Keep the body factual. Do not invent business intent that the diff does not
support.

## Footers

Footers come after a blank line.

Common footers:

- `Fixes: #123` — closes an issue when merged
- `Refs: #123` — links related work without closing it
- `Co-Authored-By: Name <email>` — additional human or AI authors
- `BREAKING CHANGE: ...` — required by this project convention for breaking work

Example:

```text
fix(auth): handle expired tokens on refresh

- Tokens were dropped silently after the refresh window expired, which forced
  unexpected logouts on mobile after idle periods.

Fixes: #482
Refs: #479
Co-Authored-By: Jane Smith <jane@example.com>
Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
```

## Breaking changes

Follow this project rule:

1. append `!` in the subject prefix
2. add a `BREAKING CHANGE:` footer
3. explain the migration path clearly

Example:

```text
feat(config)!: replace legacy auth env names

BREAKING CHANGE: `AUTH_URL` and `AUTH_SECRET` are replaced by
`APP_AUTH_URL` and `APP_AUTH_SECRET`. Update deployment secrets and local
`.env` files before rollout.
```

## Atomic commit heuristics

A commit is atomic when it represents one coherent reason to change the repo.

Good boundaries:

- one bug fix
- one feature slice
- one refactor with no behavior change
- one dependency/tooling update
- one docs-only update

Signs you should split further:

- the subject needs "and"
- different review criteria apply to different hunks
- part of the change could be reverted independently
- one file mixes refactor and behavior change

When a file contains multiple concerns, prefer patch staging (`git add -p`) over
forcing them into the same commit.

## Lockfiles and dependency changes

When dependency manifests change, keep the lockfile with the commit that makes it
necessary. If several dependency edits happen across multiple commits, prefer the
lockfile in the **last** relevant dependency commit so it reflects the final
resolved state.

## Examples by scenario

### New capability

```text
feat(dashboard): add portfolio performance chart

- Analysts had to export data to compare daily performance across accounts.
- Add an in-app chart so the weekly review can happen without leaving the
  portfolio dashboard.
```

### Bug fix

```text
fix(api): preserve retry-after on rate-limit responses

- Clients could not back off correctly because the upstream retry window was
  stripped from 429 responses.
- Preserve the header so callers can respect the provider's limit.
```

### Refactor

```text
refactor(auth): isolate token parsing from middleware

- Separate parsing from request enforcement so future auth providers can reuse
  the same token decoding path without duplicating middleware logic.
```

### Performance

```text
perf(search): memoize normalized query parsing

- Repeated parsing of identical hot queries added avoidable CPU overhead during
  traffic spikes.
- Memoize the normalized parse result to reduce duplicate work.
```

### Tooling / chores

```text
chore(format): replace Prettier with Biome

- The team wanted one faster tool for formatting and lint-adjacent checks to
  reduce local setup and CI time.
```

## Anti-patterns

Avoid:

- `chore: update files`
- `fix: stuff`
- `feat: wip`
- subjects that just name touched files
- bodies that repeat the subject in longer form
- paragraph-form bodies where a bullet list would scan faster
- mixed refactor + bug fix commits when they can be separated
- invented `BREAKING CHANGE` notes without a concrete migration path

## Semantic versioning mapping

| Commit type                                    | Version bump     |
| ---------------------------------------------- | ---------------- |
| `fix`                                          | patch            |
| `feat`                                         | minor            |
| breaking change (`!` and/or `BREAKING CHANGE`) | major            |
| other types                                    | no implicit bump |

## Final self-check before commit

Before committing, confirm:

- type matches the dominant intent
- scope is helpful and not vague
- subject is imperative and specific
- body explains why or impact
- footers are present when needed
- commit contains exactly one logical concern
