# YAGNI — You Aren't Gonna Need It

## 1. Definition

YAGNI means implement only what the current requirement, test, or integration path needs.
Prefer the smallest concrete solution that works now and keeps the next change cheap; do not ship guesses about future use.

## 2. When to Apply YAGNI

- A proposed feature has no current user, caller, acceptance criterion, or failing test.
- An abstraction, hook, or framework exists only for a possible future variant.
- Configuration, flags, retries, fallbacks, or extension points are being added without active demand.
- A design is getting broader to feel reusable rather than to solve today’s problem.
- Scale, concurrency, caching, distribution, or performance work is being driven by hypothetical load.
- The design discussion is abstract, but no small concrete patch or example proves the need.
- A cleanup adds indirection mainly for elegance, tooling, or theoretical flexibility.

## 3. When NOT to Apply YAGNI

- The requirement is real now, even if the implementation is staged.
- Multiple current callers or variants already need the same seam.
- A small refactor is needed now to make the next concrete change safe or affordable.
- The complexity is unavoidable because of a present constraint: protocol, compatibility, data shape, deployment boundary, safety, or operations.
- A narrow abstraction preserves important information and reduces current complexity instead of speculating about future reuse.

## 4. Rules

- Do not implement behavior without a current use case, test, or integration path.
- Do not add hooks, flags, configuration, or plugin points without an active caller.
- Do not build framework or platform code before the product need is stable.
- Do not generalize from one implementation.
- Prefer a small concrete patch over a reusable mechanism.
- Refactor only for the next real change, not the next imagined five.
- Keep interfaces narrow and information-rich; do not erase meaningful distinctions to make an API look generic.
- Prefer direct composition over multi-mode helpers and option bags.
- Keep design decisions reversible; defer the rest.
- Do not add code purely for imagined scale, unlikely failure modes, or tool-driven cleanliness.
- Remove features or indirection whose current cost exceeds current value.

## 5. Anti-Patterns

- Speculative generality: code for imagined future variants, users, or integrations.
- Premature abstraction: shared structure before shared behavior is proven by current use.
- Over-configurability: knobs, flags, and option bags for paths nobody exercises.
- Building for hypothetical scale: queues, sharding, async pipelines, caching layers, or microservices before present load requires them.
- Generic flattening: a “clean” interface that throws away distinctions the current system still needs.
- Framework-first design: inventing infrastructure before the concrete workflow is stable.

## 6. Safe Extension Patterns

- Composition over configuration: add a small collaborator before adding a new mode flag.
- Narrow seams: expose only the behavior current callers need.
- Concrete patch first: prove the change with working code before inventing general machinery.
- Incremental extension: implement one real variant, then generalize only when the next real variant stays aligned.
- Refactor on demand: reshape code immediately before the next concrete change, not long before it.
- Small uniform core: keep the center simple and push unavoidable special cases to the edges.

## 7. Heuristics

- Build now when the requirement is explicit, current, and testable.
- Defer when the rationale starts with “we might need.”
- Duplicate when the abstraction would be wider than the current need.
- Generalize only after repeated real use exposes a stable seam.
- Extend when the new behavior fits the existing model without flags, leakage, or loss of information.
- Rewrite or re-extract when the current abstraction fights the use case.
- Choose the solution with the fewest moving parts that still leaves the next change affordable.

## 8. Influenced By

- Steve McConnell
- Linus Torvalds
- Rich Hickey
- Kent Beck
- Alan Kay
