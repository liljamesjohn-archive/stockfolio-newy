<!--
Title must follow Conventional Commits (e.g. `feat(dashboard): add portfolio import`).
Subject ≤ 72 characters. Keep this PR focused on one logical change.
-->

## Summary

<!-- 1–3 bullets describing why this change exists and the user-visible outcome. -->

-

## Changes

<!-- Bullet list of notable edits. Group by area when helpful. -->

-

## Test plan

<!-- Runnable steps or commands that prove the change works. Include edge cases that matter. -->

- [ ]

## Risks / rollback

<!-- Known risks, migration notes, or "none" with a one-line justification. Rollback note if the change isn't a pure revert. -->

-

## Database migration checklist

<!-- Remove section if no SQL changes. -->

- [ ] Reviewed generated SQL in `apps/database/supabase/migrations/*.sql`
- [ ] Migration is additive (old app build keeps working during deploy window)
- [ ] Regenerated `packages/supabase/src/types/database.ts` and committed
