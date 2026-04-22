# Stockfolio — Agent Instructions

## Skills for git operations

Prefer these over running raw `git`/`gh` commands:

| Task                                   | Skill                  |
| -------------------------------------- | ---------------------- |
| Create a new feature branch            | `git-branch`           |
| Turn working-tree changes into commits | `git-commit`           |
| Push branch and open draft PR          | `git-pull-request`     |

Each skill encodes the conventions from `github-workflow.md`. Invoke by name instead of scripting the steps manually.

## Deployment

See `.claude/rules/deployment.md` for the production deployment model (Supabase migrations via manual `workflow_dispatch`, Vercel Git integration for the dashboard, env var matrix, rollback procedures).
