# YAGNI — You Aren't Gonna Need It

Operational reference for an AI coding agent. Use before adding a
feature, flag, abstraction, parameter, type parameter, config key,
error branch, layer, or dependency.

## Core principle

> "Always implement things when you actually need them, never when you
> just foresee that you need them." — Kent Beck

YAGNI governs **what you build**, not **what you think about**. Design,
planning, and sketching futures are free. Encoding unvalidated guesses
as production code is not. Every speculative feature is a bet you
haven't lost yet.

Related one-liners pointing at the same target:

- Knuth (1974): *"Premature optimization is the root of all evil."*
- Dijkstra (1975): *"Simplicity is prerequisite for reliability."*
- Schneier (1999): *"The worst enemy of security is complexity."*

## The four costs of speculative features (Fowler)

A **presumptive feature** is any code supporting a use not yet exposed
to a real user. Four costs, all non-zero:

| Cost | Meaning | Paid by |
|------|---------|---------|
| **Build** | Analysis + coding + tests for work that may never deliver value. | Wrong features. |
| **Delay** | Features you *could* have shipped instead now lag. | All presumptive features. |
| **Carry** | Every speculative line raises the tax on every future change (reading, debugging, modifying, testing). Compounds until removal or activation. | All presumptive features. |
| **Repair** | When the guess was wrong in shape, the fix is rework + route-around. This is textbook technical debt. | "Right feature, built wrong." |

Class → cost mapping:
- **Wrong feature** → build + carry + delay.
- **Right feature, built wrong** → repair + carry + delay.
- **Right feature, built right** → carry + delay (still > 0).

Fowler's critical caveats:
- *"YAGNI only applies to capabilities built into the software to
  support a presumptive feature; it does not apply to effort to make
  the software easier to modify."* Refactoring is **not** a YAGNI
  violation.
- *"YAGNI is only a viable strategy if the code is easy to change."*
  Without refactoring discipline, YAGNI degenerates into tech debt.

## When YAGNI applies — concrete signals

Stop signs. If a change matches any of these *with no current caller*,
delete it:

- **Feature flags with no rollout plan / no cleanup ticket.**
- **Config knobs no operator overrides.** Defaults with one caller
  need not be configurable.
- **Abstraction layers with exactly one implementer.** Interfaces,
  strategies, adapters, base classes, registries where `grep` finds
  one concrete.
- **Plugin / extension architectures with no second plugin.**
- **Generic type parameters instantiated with one type.**
- **Options / parameter bags with fields nobody reads.**
- **Error branches for states the type system or caller forbids.**
- **"Just in case" retries, caches, timeouts** not tied to observed
  failure or SLO.
- **DTOs that are 1:1 copies of domain objects.**
- **Event buses for three call sites that could be direct calls.**
- **Premature async / queue / worker** indirection when sync meets
  requirements.
- **Pre-split microservices** before a monolith has shown seams.
- **Stub methods / empty overrides** for future subclasses.
- **Micro-optimizations** in code paths not measured hot (Pike rule
  1–2, Knuth's 97%).
- **Parameterization of things that have never varied.**
- **Speculative fields on schemas / protobufs / API payloads.**
- **Test doubles / mocks for subclasses that don't exist.** Feathers:
  if the only caller is a test, delete both.

**Rule of thumb:** if you cannot name the commit / PR / ticket where
the next caller appears, the abstraction is not needed yet.

## When YAGNI does NOT apply — concrete signals

YAGNI assumes change is cheap. Where change is expensive or
irreversible, it must yield.

- **One-way doors.** Decisions that cannot be cheaply reversed once
  code / data / users depend on them.
- **Public / external APIs.** Once published, every field is a
  compatibility contract.
- **Persisted data formats and schemas.** Migrations touch every row
  and every backup. A `version` field or sum-type envelope is cheap
  now, catastrophic later.
- **Wire formats / protocols.** Forward/backward compatibility
  primitives must exist day one.
- **Security-critical code.** Authn/authz, input validation, secret
  handling, crypto, CSRF/XSS, rate limits, audit logging — properties
  of the system, not features to bolt on.
- **Observability.** Structured logging, request IDs, metrics, tracing.
  Adding during an incident is the wrong time.
- **Internationalization / localization.** Retrofitting is notoriously
  painful. Fowler calls this out explicitly.
- **Concurrency / isolation boundaries.** Transaction scopes,
  idempotency keys, locking discipline. Wrong choices corrupt data.
- **Accessibility (a11y).** Cheap up-front, expensive to retrofit.
- **Error taxonomy at module boundaries.** Typed errors flow outward;
  caller contracts depend on them.
- **Architectural seams.** Keep state, effects, and policy separable
  from pure logic (Hickey — this is simplicity, not speculation).

**Sanity test:** is the cost of repair catastrophic, non-local, or
user-visible? If yes, YAGNI does not grant permission to defer.

## Decision heuristics (execute in order)

Before adding any code without a current caller:

1. **Concrete caller today?** — Can I point to the exact file / line /
   test that will exercise this on merge? No → do not add.
2. **Single implementer?** — If this is an abstraction, ≥ 2 concrete
   implementations today? No → inline.
3. **Reversibility (one-way door test)**:
   - Minutes/hours to add later → defer.
   - Days, local refactor → defer.
   - Weeks, cross-cutting; requires migration, breaks API compat,
     coordinated deploy → consider adding now.
   - Irreversible (data loss, leaked secret, security posture,
     protocol compat) → add now, carefully.
4. **Observed or imagined need?** — Is there a ticket, bug, user
   request, metric, or incident? "I think we'll want X" is not
   observed.
5. **Type system already forbids this state?** — If yes, the
   branch/check is dead code.
6. **Simplest version sufficient for today's caller?** (Pike rule 3: n
   is usually small.) If yes, ship it.
7. **Does adding this complect concerns Hickey would keep separate?**
   If yes, restructuring is a *simplicity* reason to act — justify in
   the PR, not as speculation.
8. **Does removing this lose real information?** If the only thing
   lost is optimistic guessing, remove it.

Pocket version:
- No caller → no code.
- One implementer → no interface.
- Not measured → not optimized.
- Not reversible → be careful now.
- Not observable → not debuggable.

## Failure modes

1. **Premature plugin architecture.** `Notifier` interface with
   `EmailNotifier` as only impl, string-keyed registry. Ship
   `sendEmail()`. Introduce the interface the day `SlackNotifier` is
   merged.
2. **Speculative generics.** `Repository<T, ID, Q extends Query<T>>`
   always used as `Repository<User, UUID, UserQuery>`.
3. **Unused configuration.** `MAX_RETRIES`, `TIMEOUT_MS`, `BATCH_SIZE`
   as env vars nobody overrides. Inline constants.
4. **Dead feature flags.** Flags 100% on for 6 months. Each is carry
   cost and a second code path.
5. **Speculative abstraction of "the database."** `DataStore`
   interface with `PostgresStore` and non-existent `InMemoryStore`
   "for future tests."
6. **Speculative inheritance.** `AbstractBaseHandler` with `beforeX`,
   `afterX`, `onError` hooks no subclass overrides. Martin's
   speculative generality smell.
7. **Options bags as future-proofing.** `processOrder(order, opts)`
   with 11 fields; every caller passes `{}`.
8. **Premature microservices.** Splitting a 2kLOC service into 5
   HTTP services "for scale."
9. **Error handling for impossible states.** `if (user == null)
   throw` after a call that already threw `NotFound`.
10. **Speculative caching.** LRU in front of a query nobody profiled.
11. **Speculative serialization.** `toJSON`/`fromJSON` on every domain
    object "for a future API." When the API arrives it needs a
    different shape.
12. **Generics for single-use test utilities.** `TestFixture<T>` with
    one consumer. Inline.
13. **DI framework in a 500-LOC service.** Constructor injection by
    hand is fine.
14. **`TODO: support X` stubs** that `throw NotImplementedError`.
    Either implement or delete. A throw is not a design.

## Engineer stances (attributed, high-signal)

### Kent Beck — origin
> "Always implement things when you actually need them, never when you
> just foresee that you need them."

*Make it work, make it right, make it fast.* The ordering **is**
YAGNI — don't work on "right" until "work"; don't work on "fast" until
"right." Performance speculation is the canonical YAGNI violation.

Four rules of simple design (priority order): passes tests → reveals
intention → no duplication → **fewest elements**. Tiebreaker: remove
anything not earning its keep.

### Martin Fowler — canonicalizer
Four costs: **build, delay, carry, repair.** Key caveats:
- YAGNI is about capabilities, not modifiability effort. Refactoring
  is encouraged.
- YAGNI requires the code be easy to change. Without refactoring
  discipline, YAGNI = debt.
- Documented exceptions (*Is Design Dead?*): i18n, persisted schemas.

### Donald Knuth — the optimization corollary
> "Premature optimization is the root of all evil. Yet we should not
> pass up our opportunities in that critical 3%."

Not anti-optimization — anti-guessing. Measure, then optimize where it
matters.

### Edsger W. Dijkstra — simplicity as correctness
> "Simplicity is prerequisite for reliability."

Speculative code inflates the state space you must reason about.

### Rich Hickey — simple vs. easy; complecting
*Simple* = un-braided, one role / one concept. *Easy* = familiar /
near at hand. They're orthogonal. Speculative features almost always
complect ("a config flag that also gates retries that also logs
differently").

*Hammock Driven Development*: think before typing. YAGNI is not
anti-thinking — it is anti-encoding-unvalidated-thought-as-code.
Thinking is free; code is not.

### John Carmack — inlining, dependency, state
> "The function that is least likely to cause a problem is one that
> doesn't exist."

Helper extracted "for reuse" with one caller is a liability — it
invites a second, mis-fitting caller.

### Rob Pike — C style
Rules 1–5:
1. Can't tell where program spends time; don't guess.
2. Measure. Don't tune until measured.
3. Fancy algorithms are slow when n is small, and n is usually small.
4. Fancy algorithms are buggier; use simple ones.
5. Data dominates — pick right data structures, algorithms follow.

Start with O(n²) on 100-element inputs; upgrade only when profile
warrants.

### Linus Torvalds — good taste
> "Rewrite it so that a special case goes away and becomes the normal
> case — that's good code."

Reject complexity that doesn't pay for itself. Prefer designs that
dissolve special cases over designs that add speculative hooks.

### Brian Kernighan — debugging discipline
> "Debugging is twice as hard as writing a program in the first place.
> So if you're as clever as you can be when you write it, how will you
> ever debug it?"

Every speculative cleverness increases future debug cost.

### Michael Feathers — legacy code reality
Legacy = code without tests. Characterization tests pin behavior.
Speculative code becomes legacy the moment it merges — it has no real
caller to pin down "correct." If the only caller is a test, delete
both.

### Robert C. Martin — speculative generality as code smell
Hooks, abstract bases, parameters, and options added "in case."
Refactorings: collapse hierarchy, inline class, remove parameter,
remove dead code. Experienced programmers create this smell more than
beginners — they've been bitten by under-generalization. YAGNI is
corrective.

### Barbara Liskov — abstraction discipline
Contribution is not "more abstractions" but *"module interfaces must
be well-defined."* If you can't write the contract in one paragraph,
you don't have the abstraction yet — don't create it.

### Bruce Schneier — simplicity as security
> "Complexity is the worst enemy of security. As systems get more
> complex, security will get worse."

Speculative code enlarges attack surface even when unused — dead code
paths, default-on flags, unused endpoints, exported admin functions.
"We might need this endpoint later" is a security risk **today**.

### Jeff Dean — scale pragmatism
Design for expected load and verify 10× still works. Don't design for
100× — that's a different system. YAGNI applied to scalability:
choose the simplest architecture that survives 10× growth; resist
100× until growth is real.

## Pre-add checklist

Run whenever about to introduce code with no current caller. Any "no"
where "yes" is required → do not add.

### A. Demand
- [ ] Concrete caller **in this PR**, or cited bug / metric / user
  request?
- [ ] Can I name the exact file(s) and line(s) that will exercise this
  on merge?
- [ ] Motivation is observed (incident, profile, user report, failing
  test), not imagined?

### B. Shape
- [ ] If abstraction: ≥ 2 concrete implementations today?
- [ ] If parameter: ≥ 2 distinct values passed today?
- [ ] If type parameter: ≥ 2 instantiation types today?
- [ ] If branch: does the type system *not already* forbid this
  state?
- [ ] If config key: does a real operator override it today?
- [ ] If feature flag: is the rollout plan (dates / cohorts / cleanup
  ticket) written down?

### C. Reversibility (one-way-door check)
- [ ] Deferring is reversible in ≤ hours or a local refactor?
- [ ] Deferring avoids a data migration, wire-protocol break, or
  public-API break?
- [ ] Deferring avoids a security / privacy / compliance posture
  change?
- [ ] Deferring avoids loss of observability during an incident?

If any **no** → YAGNI does not license deferral. Design carefully.

### D. Cost accounting (Fowler's four)
- [ ] Build cost justified by today's value?
- [ ] Delay cost: not displacing a higher-value change?
- [ ] Carry cost: leaves codebase no more complex per unit of
  delivered value?
- [ ] Repair cost: if guess is wrong, fix is local?

### E. Simplicity (Dijkstra / Hickey / Pike)
- [ ] Decomplects rather than braids?
- [ ] Simplest design satisfying today's requirement?
- [ ] Performance justified by measurement (Knuth / Pike 1–2)?
- [ ] Eliminates a special case, not creates one (Torvalds)?
- [ ] Readable at 2am (Kernighan)?

### F. Safety (Schneier / Feathers)
- [ ] Reduces or expands attack surface?
- [ ] Exercised by a test with a real caller, not a test-only caller?
- [ ] If removed today, anything real breaks?

### G. Final gate
- [ ] Can I delete the diff and still satisfy the PR's stated
  acceptance criteria?
  - Yes → delete it.
  - No → keep only the minimum that flips the answer to "no."

## Common misreadings to refuse

1. **"YAGNI = skip tests / skip types / ship sloppy."** No. YAGNI is
   about speculative *features*, not speculative *quality*. Tests,
   types, and refactoring keep YAGNI viable.
2. **"YAGNI = never think about the future."** No. Beck, Hickey, and
   Liskov all demand deep thought. YAGNI forbids encoding unvalidated
   thought as code — not the thought itself.
3. **"YAGNI = inline everything."** No. Two real implementers today →
   the abstraction earns its keep today.
4. **"YAGNI applies everywhere."** No. Public APIs, persisted
   schemas, wire protocols, security, i18n, a11y, observability are
   classic exceptions.
5. **"YAGNI means no architecture."** No. Architecture keeps
   cost-of-change low — the enabler of YAGNI.

## One-page summary

- **Rule:** build for today's caller; refactor freely; defer
  everything else.
- **Four costs:** build, delay, carry, repair.
- **Add-now signals:** concrete caller today; ≥ 2 implementers;
  measured hotspot; one-way door; public contract; persisted data;
  security, i18n, a11y, observability.
- **Remove signals:** single implementer; unused config/flag;
  unreachable branch; speculative generic; test-only caller; "we
  might need it" comment; pre-split service; unmeasured optimization.
- **Key heuristic:** if deleting the diff still satisfies acceptance
  criteria, delete the diff.
- **Enabling practice:** aggressive refactoring and testing. YAGNI
  without these is debt.
