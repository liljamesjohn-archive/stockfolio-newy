# Goal-Driven Execution

Load this when you need to define proof, sequence work, or keep a fix or refactor grounded in observable outcomes.

## Default Move

1. Translate the request into a concrete success condition.
2. Reproduce the current bug or lock behavior with a test when practical.
3. Make one focused change.
4. Re-run the proof.
5. Check for regressions before claiming completion.

## Verification Defaults

- Bug fix: failing reproduction or regression test first, then passing proof.
- Feature: happy-path check plus one edge or failure case when it materially matters.
- Refactor or cleanup: before/after proof that behavior is preserved.
- Review pass: explicit evidence for each claimed issue or non-issue.

## Example 1: Vague vs. Verifiable

**User Request:** "Fix session expiry"

**Before**

```text
I'll inspect the auth flow, update the middleware, and test a few cases.
```

This does not define the bug, the expected behavior, or the proof that the fix works.

**After**

```text
Success condition:
- an idle session redirects to login after expiry,
- an active session still reaches the intended destination,
- existing auth navigation still passes.

Plan:
1. Add a failing reproduction for the idle-timeout case.
   Verify: the test fails before the fix.
2. Change the smallest auth path responsible for expiry handling.
   Verify: the new test passes.
3. Re-run nearby auth tests.
   Verify: no regression in sign-in, sign-out, or active-session navigation.
```

## Example 2: Multi-step with Verification

**User Request:** "Add rate limiting to the API"

Break the work into independently provable steps instead of implementing the whole system at once:

```text
1. Add in-memory rate limiting to one route.
   Verify: the 11th request returns 429.
2. Extract the limiter into shared middleware only after the first route works.
   Verify: the original route still passes and a second route now shares the behavior.
3. Add Redis only if multi-instance support is a confirmed requirement.
   Verify: two app instances share the same counter.
```

## Example 3: Test-first Verification

**User Request:** "The leaderboard sorts ties inconsistently"

**Before**

```ts
export const sortLeaderboard = (players: Player[]) => {
  return players.toSorted((left, right) => {
    return right.score - left.score || left.name.localeCompare(right.name);
  });
};
```

This changes the implementation before proving what is broken.

**After**

```ts
test("sortLeaderboard keeps ties deterministic", () => {
  const players: Player[] = [
    { id: "2", name: "Bob", score: 100 },
    { id: "1", name: "Alice", score: 100 },
    { id: "3", name: "Cara", score: 90 },
  ];

  expect(sortLeaderboard(players)).toEqual([
    { id: "1", name: "Alice", score: 100 },
    { id: "2", name: "Bob", score: 100 },
    { id: "3", name: "Cara", score: 90 },
  ]);
});
```

Write the proof first, watch it fail, then change the implementation with the expected order pinned down.

## Self-check

- Is the proof specific enough that another engineer could rerun it?
- Do I know what failure looks like before I start editing?
- Have I validated the final state instead of only describing it?