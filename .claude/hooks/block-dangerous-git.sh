#!/usr/bin/env bash
set -euo pipefail

# PreToolUse hook — blocks destructive git commands.
# Matcher: Bash | Exit 2 = block, Exit 0 = allow

COMMAND=$(jq -r '.tool_input.command // empty')

# Only inspect the first line of the shell command.
# Heredoc bodies (commit messages, PR bodies) can contain example git commands
# that must not trigger the hook.
COMMAND=$(echo "$COMMAND" | head -n1)

echo "$COMMAND" | grep -qE "\bgit\s" || exit 0

# Strip quoted strings so patterns match command structure, not message content
COMMAND=$(echo "$COMMAND" | sed "s/['\"][^'\"]*['\"]//g")

block() {
  echo "BLOCKED: $1" >&2
  exit 2
}

# Force push (flags and +refspec syntax)
if echo "$COMMAND" | grep -qE "git\s+push\s" && echo "$COMMAND" | grep -qE "(--force|--force-with-lease|--force-if-includes)\b|\s-f\b|\s\+\S"; then
  block "Force push rewrites remote history."
fi

# Hard reset
if echo "$COMMAND" | grep -qE "git\s+reset\s+--hard"; then
  block "Hard reset discards all uncommitted work."
fi

# Delete untracked files
if echo "$COMMAND" | grep -qE "git\s+clean\s+-[a-z]*f"; then
  block "git clean -f permanently deletes untracked files."
fi

# Discard all working changes
if echo "$COMMAND" | grep -qE "git\s+(checkout|restore)\b.*\s\.\s*$"; then
  block "Discards all working tree changes."
fi

# Force-delete branch
if echo "$COMMAND" | grep -qE "git\s+branch\s+-D\b"; then
  block "Force-deletes branch without merge check. Use -d."
fi

# Hook bypass
if echo "$COMMAND" | grep -qE "git\s+(commit|push)\s" && echo "$COMMAND" | grep -qE -- "--no-verify"; then
  block "--no-verify bypasses git hooks."
fi

# Hook redirection
if echo "$COMMAND" | grep -qE "git\s+config\s+.*core\.hooksPath"; then
  block "Changing core.hooksPath redirects hook execution."
fi

# Blind staging
if echo "$COMMAND" | grep -qE "git\s+add\s+(-A|--all|-u|--update)\b|git\s+add\s+(\.|\*|:/)\s*$"; then
  block "Blind staging. Add files by name instead."
fi

# Current branch (may be empty outside a repo or during detached HEAD)
current_branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")

# Direct push to main — explicit target
if echo "$COMMAND" | grep -qE "git\s+push\s" && echo "$COMMAND" | grep -qE "(^|[[:space:]]|:)main([[:space:]]|$|:)"; then
  block "Direct push to 'main' is forbidden. Open a PR from a feature branch."
fi

# Bare push ('git push' or 'git push origin') while HEAD is on main
if echo "$COMMAND" | grep -qE "^[[:space:]]*git\s+push(\s+origin)?\s*$" && [ "$current_branch" = "main" ]; then
  block "Bare push while on 'main' is forbidden. Branch first via git-branch."
fi

# Push from a branch whose name violates the project regex.
# Lefthook pre-push skips file-less pushes, so this is the reliable layer.
if echo "$COMMAND" | grep -qE "git\s+push\b" && [ -n "$current_branch" ] && [ "$current_branch" != "main" ] && ! echo "$current_branch" | grep -qE '^(feat|fix|chore|docs|refactor|test|perf|ci|build)/[a-z0-9][a-z0-9-]{1,39}$'; then
  block "Branch '$current_branch' does not match naming rule ^(feat|fix|chore|docs|refactor|test|perf|ci|build)/<kebab-slug>$."
fi

# Warn when branching from a non-main base (stacked branches complicate review)
if echo "$COMMAND" | grep -qE "git\s+(checkout\s+-b|switch\s+-c)\s" && [ -n "$current_branch" ] && [ "$current_branch" != "main" ]; then
  echo "WARN: branching from '$current_branch' (not main). Stacked branches make review harder; consider 'git switch main && git pull --ff-only' first." >&2
fi

exit 0