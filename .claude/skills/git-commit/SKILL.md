---
name: git-commit
description: >
  Automatically detects and reorganizes uncommitted changes into atomic Conventional Commits, ensuring one logical change per commit with clear intent. Use optimistically whenever a significant block of work appears complete—after implementation, session, or milestone—or whenever pending changes are ready to checkpoint or review. Use to keep history clean, reviewable, and reversible, whether or not the user explicitly requested commits, staging, or message writing. Also responds to any sign of conventional commits, requests to structure or group changes, or wrap up recent edits.
---

# Atomic Git Commits

Turn messy local changes into a clean, reviewable sequence of atomic commits.
Optimize for **atomicity**, **reversibility**, **bisectability**, and
high-signal Conventional Commit messages that explain **why** the change exists.

## 1) Preflight: inspect repo state first

Run in parallel when possible:

```bash
git status --short --branch
git diff --stat
git diff --cached --stat
git ls-files --others --exclude-standard
```

Before touching the index:

- Stop and explain if there are merge conflicts, an in-progress rebase/cherry-pick,
  or nothing to commit.
- Flag sensitive files immediately and keep them out of commits unless the user
  explicitly asks: `.env*`, secrets, credentials, tokens, private keys,
  local-only config, or unrelated generated artifacts.
- Notice whether work is already partially staged. Preserve intentional staged
  boundaries unless they are clearly broken and the user asked you to reorganize.

## 2) Understand the changes before planning

Read the diffs you do not already understand.

- For tracked changes: `git diff -- <path>`
- For staged changes: `git diff --cached -- <path>`
- For untracked files: read the file directly
- For large files: inspect focused diffs by file before deciding commit grouping

Identify:

- the distinct logical concerns
- which files must travel together
- dependencies between commits
- mixed-concern files that will require partial staging
- files that are pure noise and should stay out of history

If the intent behind a change is unclear and the message would require guessing,
ask the user before committing.

## 3) Plan commit boundaries by concern, not by file count

Create the **smallest sensible** commits that keep history readable.

Use these ordering heuristics:

1. foundations/shared code before consumers
2. deletions before replacements
3. config/tooling before code that depends on it
4. docs/tests after the code they describe, unless they are the only change
5. lockfiles last, reflecting the final resolved dependency state

Use this check before approving a boundary:

> If this single commit were reverted on its own, would the repository and the
> story still make sense?

### Partial staging is allowed and often preferred

Do **not** assume a whole file must belong to one commit.

When the same file contains more than one logical concern, prefer patch staging:

```bash
git add -p path/to/file
```

To unstage while keeping working-tree changes:

```bash
git restore --staged path/to/file
```

To unstage only selected hunks from the index:

```bash
git restore --staged --patch path/to/file
```

Only fall back to whole-file staging when hunks are too entangled to separate
cleanly.

## 4) Execute each commit carefully

For each planned commit:

### A. Stage exactly the intended content

Prefer explicit paths and patch staging.

Allowed patterns:

```bash
git add path/to/file1 path/to/file2
git add path/to/new-directory/
git add -p path/to/mixed-file
git add path/to/deleted-file
```

Avoid broad staging commands like `git add -A`, `git add .`, or `git add -u`
when creating atomic commits, unless the user explicitly wants a single
all-changes commit.

### B. Verify the staged snapshot before committing

Always inspect what is actually staged:

```bash
git diff --cached --stat
git diff --cached
```

Check that:

- the staged diff contains exactly one concern
- no sensitive or accidental files slipped in
- no unrelated debug code, temporary logs, or commented-out experiments remain
- no unresolved conflict markers are present

If the staged snapshot is wrong, fix the index before continuing.

### C. Write a strong Conventional Commit message

Use the project convention from `references/conventional-commits.md`.

Requirements:

- subject is concise, imperative, has no trailing period, and is **≤ 72 characters** including the `type(scope):` prefix
- body explains **why**, constraints, tradeoffs, or user impact — not just what
  the diff already shows
- body is a bulleted list — one item per reason, constraint, tradeoff, or
  impact; no paragraph prose
- scope is used when it improves precision
- footers are added when relevant (`Fixes`, `Refs`, `Co-Authored-By`,
  `BREAKING CHANGE`)
- if AI materially helped author the change, include the AI co-author footer when
  that matches the repo's norms

If the change is breaking, follow the repo convention exactly.

### D. Commit with preserved formatting

Use a heredoc so line breaks and wrapping survive shell execution:

```bash
git commit -m "$(cat <<'EOF'
type(scope): short imperative subject

- Why this change was necessary.
EOF
)"
```

## 5) After each commit, reassess the remaining diff

After every commit:

```bash
git status --short
git diff --stat
git diff --cached --stat
```

Then decide whether the remainder is:

- the next logical commit
- leftover noise to leave uncommitted
- evidence that the previous commit boundary was wrong and needs adjustment

Do not blindly repeat the original plan if the remaining diff tells a better
story.

## 6) Final reporting

At the end:

```bash
git log --oneline --decorate -n <number-of-new-commits>
```

Show the user:

- the new commit list in order
- any files intentionally left uncommitted
- any concerns that could not be cleanly separated
- whether the branch is ready to push

Offer to push only after all commits are complete. Never push automatically.

## Quality bar

A great result has these properties:

- each commit represents one logical concern
- history is easy to review and revert
- messages explain intent and impact
- partial staging is used when it improves atomicity
- sensitive files stay out of history
- the user never has to clean up a commit you invented carelessly

## Common failure modes to avoid

- grouping by filename instead of logical concern
- refusing to split a mixed file when patch staging would work
- inventing rationale that is not supported by the diff or user context
- committing generated noise, secrets, or local machine files
- writing subjects that merely restate filenames or commands
- creating a lockfile commit before dependency manifests settle
- pushing when the user only asked for commits

For commit type selection, scope rules, body templates, breaking-change policy,
and examples, consult `references/conventional-commits.md`.
