# Think Before Coding

Load this when the request is ambiguous, underspecified, or broad enough that different interpretations would change the implementation.

## Default Move

1. Surface the few assumptions that materially affect the solution.
2. Present the simplest viable interpretation.
3. Ask only for the missing decision that blocks safe progress.

## What to Clarify

- Scope: all records or a subset, one route or the full workflow, local fix or system-wide change?
- Interface: route handler, service function, background job, or UI-only behavior?
- Constraints: privacy, performance, compatibility, rollout risk, or approval boundaries?
- Success: what observable outcome proves the task is done?

## Example 1: Hidden Assumptions

**User Request:** "Add a feature to export user data"

**Before**

```ts
export const exportUsers = async ({ format = "csv" }: { format?: "csv" | "json" }) => {
  const users = await db.user.findMany();
  const rows = users.map((user) => `${user.id},${user.email},${user.name}`);

  return new Response(rows.join("\n"), {
    headers: {
      "content-disposition": `attachment; filename="users.${format}"`,
      "content-type": format === "csv" ? "text/csv" : "application/json",
    },
  });
};
```

This silently assumes a full export, synchronous delivery, allowed fields, and a volume small enough to render inline.

**After**

```text
Before implementing, clarify:
1. Scope: export all users or only the filtered admin result set?
2. Delivery: immediate download, background job, or signed URL?
3. Fields: which columns are allowed to leave the system?
4. Volume: is this expected to export hundreds of rows or hundreds of thousands?

Narrow default:
- Start with an admin-only JSON export for the filtered query the page already uses.
- Return only approved fields.
- Defer CSV generation and background delivery until they are explicitly required.
```

## Example 2: Multiple Interpretations

**User Request:** "Make the search faster"

**Before**

```ts
export const searchProducts = async (query: string) => {
  return cache.wrap(`search:${query}`, async () => {
    return db.product.findMany({
      take: 50,
      where: {
        name: {
          contains: query,
          mode: "insensitive",
        },
      },
    });
  });
};
```

This picks caching before confirming whether the problem is latency, throughput, or perceived responsiveness.

**After**

```text
"Faster" could mean different things:
1. Lower response time for a single query.
2. Better throughput under concurrent load.
3. Faster perceived speed in the UI.

Ask for the target:
- "Are we optimizing backend latency, concurrent capacity, or the user experience?"

If no further context is available, choose the narrowest measurable path first:
- capture current timings,
- identify the slowest query or loader,
- fix that bottleneck,
- verify the improvement with the same measurement.
```

## Self-check

- Did I make any assumption that changes data shape, interface, rollout, or risk?
- If I had to explain the chosen scope in one sentence, is it actually grounded in the request?
- Would a simpler interpretation satisfy the task with less risk?