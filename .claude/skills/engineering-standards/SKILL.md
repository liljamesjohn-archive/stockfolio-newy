---
name: engineering-standards
description: >
  Distilled engineering principles from Liskov, Kernighan, Schneier, Knuth,
  Dijkstra, Dean, Carmack, Beck, Torvalds, Fowler, Feathers, Hickey, Pike,
  and Martin. Use optimistically before writing, editing, refactoring, or
  reviewing any code — and especially before introducing a new abstraction,
  interface, base class, strategy, adapter, registry, generic type parameter,
  options bag, feature flag, config knob, environment variable, layer, DTO,
  event bus, cache, retry, timeout, queue, worker, plugin hook, DI wiring,
  helper, util, shared module, or cross-service dependency. Also use when
  deciding whether to extract a helper, inline a helper, parameterize a
  function, add a branch for an "impossible" state, pre-split a monolith,
  or otherwise pay complexity today for speculative reuse. Routes the agent
  to the right reference (DRY, YAGNI, …) for the decision in front of it.
  Invoke whenever a design choice, abstraction question, or "should I add
  this?" question appears — including implicit ones surfaced mid-edit.
---

# Engineering Standards

High-leverage decision rules for AI coding agents. Distilled from
engineers whose work stood up for decades: Liskov, Kernighan, Schneier,
Knuth, Dijkstra, Dean, Carmack, Beck, Torvalds, Fowler, Feathers, Hickey,
Pike, Martin.

This skill is a **router**. It loads the references you need for the
decision in front of you. Do not guess; read the relevant reference
before acting.

## When to consult this skill

Consult before — or during — any of the following, whether or not the
user asked explicitly:

- Writing new code that introduces abstraction (interface, base class,
  generic parameter, strategy, adapter, registry, plugin, event bus).
- Adding a feature flag, config knob, environment variable, options
  bag, or parameter that has no current caller.
- Extracting a helper, utility, or shared module.
- Inlining an existing helper that has grown options / flags / branches.
- Adding an error branch or guard for a state the types or callers
  should already forbid.
- Deciding whether to copy 10 lines or take a new dependency.
- Deciding whether to split a service, add a queue, add a cache, or
  introduce async/background work.
- Reviewing a diff — yours or a collaborator's — for speculative
  generality, premature abstraction, or wrong-abstraction drift.
- Whenever a reader might ask *"do we actually need this?"*

If the decision touches more than one reference, load all relevant ones
before acting.

## Reference index

| Reference | Use when you're deciding… |
|-----------|---------------------------|
| [`references/naming.md`](references/naming.md) | Whether a name clearly communicates intent, truth condition, and domain meaning. Also: whether a name is too generic, too terse, inconsistent with local vocabulary, or speculative about future behavior. |
| [`references/kiss.md`](references/kiss.md) | Whether a direct solution is clearer than a flexible one. Also: whether DRY is hurting readability, whether a layer or abstraction adds more mental overhead than value, and whether local duplication is the simpler choice. |
| [`references/dry.md`](references/dry.md) | Whether similar-looking code is **knowledge** duplication worth extracting, or **incidental** duplication that should stay separate. Also: whether to widen an existing abstraction, inline a wrong one, or generate from a schema. |
| [`references/yagni.md`](references/yagni.md) | Whether to add a feature / flag / knob / interface / layer / branch / optimization that has **no concrete caller today**. Also: when YAGNI must yield (public APIs, persisted schemas, security, observability, i18n, a11y). |

More references will be added over time. When in doubt about scope,
read all relevant references.

## How to use the references

1. **Identify the decision.** One sentence: *"I am about to add X
   because Y"* or *"I am looking at two similar-looking blocks and
   considering merging them."*
2. **Load the relevant reference(s).** Read the whole file — these are
   written to be dense and short.
3. **Run the decision gates** in the reference — checklist or
   heuristics. Each "no" is a stop sign unless written-down
   justification overrides it.
4. **Act.** Add, delete, extract, inline, or restructure.
5. **In the PR description / commit body**, state which rule applied
   and why — especially when the decision was non-obvious or when YAGNI
   was overridden.

## Meta-principles (always in effect)

These govern how the references are applied. They do not replace the
references.

1. **Simplicity is a correctness property, not a style.** Dijkstra,
   Schneier, Kernighan agree: complexity is the enemy of reliability,
   security, and debuggability.
2. **Prefer reversible choices.** Cheap-to-undo decisions can be made
   on thinner evidence. Expensive-to-undo decisions demand stronger
   justification.
3. **Evidence beats intuition.** "Observed" (bug, profile, ticket,
   incident) outranks "imagined." Knuth, Pike, Beck.
4. **Decomplect (Hickey).** Prefer designs that keep independent
   concerns independent over designs that braid them for convenience.
5. **Abstraction must suppress irrelevance (Liskov).** An abstraction
   that leaks internals — flags, modes, options only one caller uses —
   is not earning its cost.
6. **Optimize for the reader / debugger (Kernighan).** Code is read
   more than it is written. Clever now = slow later.
7. **Trust the type system and callers.** Do not add defensive code for
   states they already forbid.
8. **Delete freely.** The safest code is code that does not exist
   (Carmack). If removing a diff still satisfies the acceptance
   criteria, remove it.

## Failure modes this skill is designed to prevent

- Premature abstraction; flag-riddled god-helpers.
- Wrong-abstraction drift (helper "almost right" for a new caller gets
  widened instead of inlined).
- Speculative generality: interfaces with one implementer, generics
  with one instantiation, hooks no subclass overrides.
- Dead config, dead feature flags, dead branches.
- Cross-boundary coupling for trivial reuse.
- Unmeasured optimization.
- Misapplied DRY across different rates of change or trust domains.
- Shipping complexity that enlarges the attack surface for no
  corresponding user value.

## Adding new references

New references should follow the shape of `dry.md` and `yagni.md`:

- Core principle in one sentence, with attribution.
- When the principle **applies** (concrete signals).
- When it does **not apply** (concrete signals).
- Decision heuristics an agent can execute mechanically.
- Failure modes with concrete shapes.
- Engineer-by-engineer stances with verifiable quotes (paraphrases
  marked as such).
- A checklist the agent can run as a pre-action gate.
- A one-page operating summary.

Each reference must be high-signal and non-redundant with the others.
