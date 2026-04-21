#!/usr/bin/env bash
set -euo pipefail

# PreToolUse hook — blocks destructive filesystem commands.
# Matcher: Bash | Exit 2 = block, Exit 0 = allow

COMMAND=$(jq -r '.tool_input.command // empty')

# Strip quoted strings so patterns match command structure, not message content
COMMAND=$(echo "$COMMAND" | sed "s/['\"][^'\"]*['\"]//g")

block() {
  echo "BLOCKED: $1" >&2
  exit 2
}

# Recursive force delete (rm with both -r and -f in any flag arrangement)
if echo "$COMMAND" | grep -qE "\brm\s" && echo "$COMMAND" | grep -qE -- "(-[a-z]*r|--recursive)" && echo "$COMMAND" | grep -qE -- "(-[a-z]*f|--force)"; then
  block "rm -rf is irreversible. Delete specific files or directories instead."
fi

# Recursive delete from root (even without -f)
if echo "$COMMAND" | grep -qE "\brm\s" && echo "$COMMAND" | grep -qE -- "(-[a-z]*r|--recursive)" && echo "$COMMAND" | grep -qE "\s/($|\s)"; then
  block "Recursive delete from root is catastrophic."
fi

# Disk format
if echo "$COMMAND" | grep -qE "\bmkfs\b"; then
  block "mkfs formats a disk partition."
fi

# Disk overwrite (writing to device files)
if echo "$COMMAND" | grep -qE "\bdd\s" && echo "$COMMAND" | grep -qE "of=/dev/"; then
  block "dd writing to device can destroy disks or partitions."
fi

# System permissions
if echo "$COMMAND" | grep -qE "chmod\s+.*777\s+/"; then
  block "chmod 777 / opens all permissions on the filesystem."
fi

# System control
if echo "$COMMAND" | grep -qE "(^|&&|\|\||;|\|)\s*(sudo\s+)?shutdown\b"; then
  block "shutdown will power off or restart the machine."
fi
if echo "$COMMAND" | grep -qE "\bkillall\s+-9\b"; then
  block "killall -9 force-kills all matching processes."
fi

exit 0