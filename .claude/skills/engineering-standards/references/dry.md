# DRY — Don't Repeat Yourself

Operational reference for an AI coding agent. Use when deciding whether to
extract, inline, duplicate, parameterize, or leave similar-looking code
alone.

## Core principle

> "Every piece of knowledge must have a single, unambiguous, authoritative
> representation within a system." — Andy Hunt & Dave Thomas,
> *The Pragmatic Programmer* (1999)

> "DRY is not about code. It's about knowledge representation." — Dave
> Thomas (2016)

DRY governs **knowledge** (a business rule, domain fact, policy, schema,
contract). It does **not** govern syntax. Two blocks that look identical
but encode different rules are not a DRY violation. One rule expressed in
two places — even with different syntax — is.

**The diagnostic question:** *if this fact changed tomorrow, would all
sites have to change, in the same direction, for the same reason, to stay
correct?* If yes → knowledge duplication. If no → incidental similarity.

## Four common misreadings

1. **"DRY means never copy-paste."** Most damaging misreading. Copy-paste
   is fine when the copies encode different concepts.
2. **"All duplication must die now."** Aggressive dedup is an anti-pattern
   when duplication is incidental. Wait for signal.
3. **"Sharing code is inherently DRY."** Sharing couples callers. If they
   evolve independently, the shared helper becomes a god-function of flags
   (Hickey — *complecting*).
4. **"DRY applies across boundaries."** Crossing a module / service /
   team / trust boundary to share trivial code imports coupling you
   cannot see. Pike: *"a little copying is better than a little
   dependency."*

## When to apply DRY — concrete signals

1. **Single-source-of-truth failure.** Changing one fact requires editing
   N files; missing any one produces a correctness bug.
2. **Observed drift bug.** Two copies silently diverged and caused an
   incident (client-side validation out of sync with server-side, docs
   vs. code, migration vs. ORM type).
3. **Same domain vocabulary, same rule.** Both sites compute the same
   domain concept ("overdue invoice", "tax for CA", "eligible user") with
   the same business definition.
4. **Schema / contract duplication.** Types, DB columns, API payload
   fields, protobuf messages describing the same shape. The right fix is
   usually **generation from one source**, not a runtime helper.
5. **Named magic values.** `0.0825` in two places that both mean "CA
   sales tax." Extract a named constant.
6. **Rule of three crossed.** The same knowledge duplication has appeared
   a third time, *and* each instance changes for the same reason. Now you
   have enough data points to see invariant vs. varying parts.

## When NOT to apply DRY — concrete signals

Leave duplication alone (or re-introduce it) when any of these hold:

1. **Coincidental similarity.** `UserValidator` and `InvoiceValidator`
   both happen to check `x != null && x.length > 0` today — different
   concepts, will diverge.
2. **Different rates of change.** One site changes with Billing rules;
   the other with Auth rules. Merging couples unrelated cadences.
3. **Different owners.** Different team / service / deployment unit /
   trust domain. Sharing here turns one team's refactor into another's
   outage.
4. **Abstraction requires flags to fit all callers.** Every
   `if opts.legacy` added to a shared helper is evidence the abstraction
   is wrong (Metz).
5. **Only two instances.** Rule of three not yet met. Two points don't
   determine a curve.
6. **No crisp domain name.** If the only names that fit are mechanical
   (`processStuff`, `handleData`, `commonUtil`, `utils`), the concept
   isn't real yet.
7. **Crosses a module boundary for trivial reuse.** Copy the 10 lines;
   skip the shared library.
8. **Test code.** Prefer revealed intent over deduplication. "AHA
   Testing" — local duplication keeps failures legible.
9. **Hot, stateful code paths.** Inlining a state-manipulating sequence
   in one function is often more auditable than chasing helpers
   (Carmack).

## Decision heuristics (run in order, stop at first firm answer)

### H1 — Knowledge or incidental?

*"If requirement X changed, would both sites **have to** change, in the
same way, to remain correct?"*
- Yes → knowledge duplication. Candidate for DRY.
- No / unsure → incidental. Leave it.

### H2 — Rate-of-change test

*"Do these sites change for the same reason, driven by the same spec /
stakeholder?"* If no → do not merge. Merging complects.

### H3 — Rule of three

- 1 instance → write it.
- 2 instances → duplicate, optionally note the similarity, keep moving.
- 3 instances → extract, now that invariant vs. varying parts are visible.

### H4 — Name test

Propose a **domain** name: `TaxPolicy.apply`, `OverdueInvoice.filter`. If
only mechanical names fit (`helper`, `utils`, `processItems`) → concept
isn't real; don't extract.

### H5 — Parameter / flag test

Draft the signature. Does it need `mode`, `type`, `legacy`, or optional
params only one caller uses? If yes → two concepts; don't merge (Metz).

### H6 — Boundary test

*"Does extraction cross a package / service / team / deployment / trust
boundary?"* If yes → prefer a small copy, or codegen from a shared
schema, not a shared runtime dependency (Pike).

### H7 — Reversibility

*"If this abstraction is wrong, what does un-doing it cost?"*
- Cheap (internal, one module) → extract freely.
- Expensive (public API, many callers, cross-repo) → demand stronger
  evidence first (Beck — *Tidy First?*).

### H8 — Good taste (Torvalds)

Before extracting, ask whether restructuring *eliminates* the duplication
rather than hiding it behind a function. A pointer-to-pointer, an
invariant change, or a different data structure may make the duplicated
branch vanish — no helper needed.

### H9 — Schema-of-truth

If the duplicated knowledge is a **shape** (types, columns, fields, enum
values), generate from one source — don't hand-maintain a runtime helper.

## Failure modes

### Premature abstraction
Two callers on day 1 → extract. Callers diverge → add a `mode` flag. By
day 90, four flags, nobody can change the function safely.
*Smell:* flags/booleans on a shared helper, `if (options.legacy)`
branches, "used by X, don't touch" comments.

### The wrong abstraction (Metz)
An "almost right" helper gets a new requirement. Next dev widens the
abstraction instead of inlining. Each change compounds the wrongness.
**Prescription:** inline back to duplication, let the real seams show,
then re-extract.

### God module / util dumping ground
`utils.ts`, `helpers.py`, `common/`, `shared/`. No cohesion. Everyone
imports it. The opposite of Liskov's abstraction goal — irrelevant detail
surfaced everywhere.

### Leaky abstraction via options bag
Helper takes `{ validate, skipCache, includeDeleted, legacy, mode,
format, ... }`. Every caller uses a different subset. The abstraction is
now a worse API than two copies.

### Cross-boundary coupling
Services share a `models` package. One needs a field; deploying requires
coordinating another team. A little copy would have cost nothing.

### Complecting (Hickey)
Shared mutable state introduced to "avoid duplicating the cache." Now
state, policy, and identity are braided. Untangling requires a rewrite.

### Test DRY-itis
Shared test setup makes tests short but unreadable — failure requires 5
file jumps. Tests prefer revealed intent over deduplication.

### Doc / code drift (a real DRY violation commonly ignored)
README says cache TTL = 10 min; code says 5. Fix by making the constant
(or the doc generator) the single source.

## Engineer stances (attributed, high-signal)

### Andy Hunt & Dave Thomas — originators
Knowledge, not syntax. Before extracting, articulate the unified piece of
knowledge in one sentence of domain language. Can't → stop.

### Kent Beck — *Four Rules of Simple Design*; Rule of Three; *Tidy First?*
Priority order: passes tests → reveals intention → no duplication →
fewest elements. Dedup ranks **below** intention-revealing clarity. Prefer
cheap reversible extractions; resist irreversible ones.

### Martin Fowler — *Refactoring*
Mastering refactoring makes you comfortable leaving duplication alone —
you can collapse it later cheaply. Wait for the proper abstraction to
reveal itself.

### Sandi Metz — *The Wrong Abstraction*
> "Duplication is far cheaper than the wrong abstraction."

When stuck in a wrong abstraction, **inline it back to duplication**,
observe what the real requirement is, then re-extract.

### Rob Pike — Go Proverbs
> "A little copying is better than a little dependency."

Do not cross a module / package / service boundary to share trivial code.

### Linus Torvalds — good taste
Great code removes special cases by restructuring, not by extracting
helpers. Check if a data-structure or invariant change makes the branch
vanish entirely before hiding it in a helper.

### Rich Hickey — *Simple Made Easy*
*Complecting* = braiding independent concerns. Refuse extractions that
braid things currently varying independently. Simple ≠ easy. Shared code
often complects; be suspicious.

### John Carmack — *Inlined Code*
In hot, stateful paths (game loops, reducers, request handlers), inlined
duplication may be correct. Don't extract just to extract; state changes
are often more auditable inline.

### Barbara Liskov — *Programming with Abstract Data Types*
> "What we desire from an abstraction is a mechanism which permits the
> expression of relevant details and the suppression of irrelevant
> details."

Extraction only earns its keep if it **suppresses irrelevance**.
Abstractions that surface internals (flags, mode, options) are
anti-abstraction. LSP: callers must be able to use any implementation
without inspecting internals.

### Donald Knuth — premature optimization analog
> "Premature optimization is the root of all evil."

**Premature abstraction is the root of much evil.** Demand evidence
(real bugs, real third instance) before paying the abstraction tax.

### Edsger W. Dijkstra
> "Simplicity is prerequisite for reliability."

Pick the option that reduces total complexity, not line count.

### Brian Kernighan
> "Debugging is twice as hard as writing the code in the first place.
> Therefore, if you write the code as cleverly as possible, you are, by
> definition, not smart enough to debug it."

Optimize for the maintainer, not the author. A clever DRY abstraction
that doubles bug-trace difficulty is a net loss.

### Michael Feathers — *Working Effectively with Legacy Code*
Correct dedup reveals **seams** (places variation plugs in cleanly);
incorrect dedup hides them. Before extracting, ask whether the extraction
creates a seam or just moves the code.

### Bruce Schneier
> "Complexity is the worst enemy of security."

Every extraction is an indirection, a contract, a trust boundary.
Abstractions that widen attack / misuse surface (shared helper used
across trust domains with different validation needs) are
security-relevant.

### Jeff Dean — large-scale systems
DRY's payoff scales with `(callers) × (rate of change of the
knowledge)`. In a monorepo with thousands of call-sites, the extraction
threshold is lower — *provided* the abstraction genuinely hides
complexity (Liskov) and has a committed owner.

## Pre-extraction checklist

Gate before creating any shared abstraction. Any "no" is a stop sign
unless justified.

### A. Real knowledge duplication?
- [ ] I can state the unified knowledge in one sentence of domain
  language.
- [ ] Changing that knowledge forces all call-sites to change, in the
  same direction, for the same reason.
- [ ] The code is semantically the same rule, not merely syntactically
  similar.

### B. Timing right?
- [ ] At least **three** real instances (Rule of Three), OR duplication
  across doc / schema / code where drift causes correctness bugs.
- [ ] Evidence (bug, drift, stakeholder request) — not speculation.

### C. Abstraction sound?
- [ ] Extracted unit has a **domain name**, not a mechanical one.
- [ ] Signature needs no `type` / `mode` / `legacy` flag to fit all
  callers.
- [ ] Each caller consumes the same subset of the API.
- [ ] Suppresses irrelevant detail (Liskov).

### D. Scope correct?
- [ ] Stays within one module / package / service / team boundary, or
  crossing is written down with a named owner.
- [ ] All call-sites share a rate of change and a stakeholder.

### E. Reversible?
- [ ] If wrong within 90 days, inlining back is cheap.
- [ ] If not cheap to reverse, confidence bar raised accordingly.

### F. Actually wins?
- [ ] Intent is **more** clear at call-sites, not less.
- [ ] Debugging does not require traversing more than one extra layer.
- [ ] A plausible restructuring would not eliminate the duplication
  entirely (Torvalds).

### G. Inline-first test (Metz)
- [ ] If I inlined any existing "almost-right" abstraction back to
  duplication, would the correct shape become obvious? If yes, do that
  first.

## One-page operating rules

1. DRY applies to knowledge, not syntax.
2. Duplicate twice freely. Extract on the third instance.
3. Prefer inlining over widening an abstraction. Adding a flag to fit a
   new caller is a failure signal.
4. Never cross a module / service / team boundary just to DRY.
5. Name in domain terms or don't extract. No `utils`, `helpers`,
   `common`.
6. Schemas and contracts are DRY's natural home — generate from one
   source of truth.
7. In tests, clarity > DRY.
8. Prefer restructuring that removes the special case over hiding it.
9. Simplicity wins ties.
10. Abstraction must suppress irrelevance (Liskov) and must not complect
    (Hickey). Otherwise it isn't abstraction — it's displacement.
