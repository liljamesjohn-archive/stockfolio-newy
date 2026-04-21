#!/usr/bin/env bash
set -euo pipefail

# PreToolUse hook — blocks destructive git commands.
# Matcher: Bash | Exit 2 = block, Exit 0 = allow

COMMAND=$(jq -r '.tool_input.command // empty')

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

exit 0