# DRY — Don't Repeat Yourself

## 1. Definition

DRY means one behavior, rule, or policy should have one authoritative implementation.
Apply it to duplicated knowledge, not every repeated line; keep duplication until the shared behavior is real, stable, and worth naming.

## 2. When to Apply DRY

- The same business rule or invariant appears in multiple places and must stay consistent.
- The same behavior is implemented in multiple active call sites with the same inputs, outputs, and reason to change.
- A current change requires editing the same logic in more than one place.
- Similar code differs only in small, explicit variations that can be parameterized cleanly.
- Repeated control flow suggests a stable common skeleton with a few replaceable steps.
- Repeated branches or lookups can be represented more clearly as data.

## 3. When NOT to Apply DRY

- Premature abstraction: two similar blocks exist, but the shared contract is not yet stable.
- Speculative generality: interfaces, hooks, registries, flags, or base classes for callers that do not exist today.
- Over-generalized utilities: `utils`, `common`, `helpers`, or option bags that collect unrelated behavior.
- Similar code changes for different reasons, different domains, or different owners.
- Deduplication would hide intent, erase types, or make the current call site harder to read.
- Test cleanup would make tests less direct or weaken independent checks.

## 4. Rules

- Do not abstract logic used in only one or two places unless the next change requires it now.
- Do not merge code that changes for different reasons.
- Do not create an interface, base class, or generic abstraction for one implementation.
- Extract only when you can name the shared behavior in domain language.
- Prefer a small duplicate over a shared helper that needs flags, mode switches, or unused parameters.
- Keep reuse close to its callers; prefer local modules over global utility buckets.
- Separate what is common from what varies before extracting.
- Keep abstractions information-rich; do not erase types or invariants to force reuse.
- Do not accept an abstraction that adds more cognitive load than it removes.
- Refactor in small, behavior-preserving steps with tests green.
- In tests, prefer readability and signal over aggressive DRY.

## 5. Refactoring Patterns

- Extraction: pull truly shared behavior into a named function or module once the contract is stable.
- Parameterization: pass varying values or behavior explicitly; stop when booleans or option bags start driving branches.
- Composition: keep the common flow in one place and inject the variable steps via small collaborators or callbacks.
- Data-driven design: replace repeated condition trees with a table, map, or declarative config when the variation is stable data.
- Inline and re-extract: when an existing abstraction fights new callers, inline it, separate the real commonality, and extract again.

## 6. Anti-Patterns

- Premature abstraction: shared code introduced before the common behavior is proven.
- Wrong abstraction: a once-useful helper no longer fits, so callers accumulate exceptions and conditionals.
- Leaky abstraction: callers must know internal modes, flags, or sequencing details to use the shared code correctly.
- Over-generalization: a reusable API is broader than current needs, usually with generics, hooks, or configuration that no real caller uses.
- Utility dumping ground: unrelated helpers are grouped by convenience rather than concept, hiding ownership and change intent.

## 7. Heuristics

- Duplicate when the code is small, local, and still clarifies the current use better than a new abstraction.
- Refactor when the same change must be made in multiple places or the common shape is already obvious.
- Leave code as-is when the similarity is only visual, the code changes for different reasons, or the best shared name would be generic.
- Inline and rethink when the current abstraction needs flags, special cases, or caller-specific branches to survive.
- Prefer the simplest design that preserves optionality for the next real change, not imagined future ones.

## 8. Influenced By

- Bjarne Stroustrup
- Robert C. Martin
- Martin Fowler
- Donald Knuth
- Kent Beck
