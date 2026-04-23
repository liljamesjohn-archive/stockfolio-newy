# KISS — Keep It Simple, Stupid

## 1. Definition

KISS means choose the solution that is easiest to understand, explain, and change.
Simple code keeps one idea in view at a time and avoids incidental machinery.
Shorter is not simpler if it takes more effort to read.

## 2. What "Simple" Means

- Readable: intent, control flow, and data flow are obvious on local reading.
- Explicit: inputs, outputs, state changes, and failure modes are visible.
- Low cognitive load: the reader tracks few concepts at once.
- Minimal indirection: the main path does not require jumping through layers.
- One dominant model: use one clear approach for the job instead of mixing patterns.

## 3. When to Apply KISS

- Choosing between a direct implementation and a flexible abstraction.
- Similar code exists, but sharing it would need flags, generics, or hidden conventions.
- A function, module, or API is harder to explain than the problem it solves.
- Reviewers must hop across files or layers to follow one basic behavior.
- The design is growing knobs, extension points, or "future-proofing" without a current need.
- A compact expression is harder to read than a few explicit steps.

## 4. When NOT to Apply KISS

- A narrow abstraction removes real complexity instead of moving it elsewhere.
- Performance, latency, memory, or concurrency constraints are measured and require extra structure.
- The domain is inherently complex and must stay explicit to remain correct.
- Safety, protocol, compatibility, or operational constraints require additional checks or boundaries.
- A "simpler" shortcut would hide invariants or collapse distinctions the system still needs.

## 5. Rules

- Prefer straightforward logic over clever or condensed expressions.
- Prefer plain data and direct control flow over framework-heavy indirection.
- Do not add an abstraction until it makes the current code easier to understand.
- Prefer duplication over a shared helper that needs flags, modes, or unused parameters.
- When DRY conflicts with clarity, keep the clearer code.
- Keep one obvious path for common behavior; avoid parallel APIs for the same job.
- Name code for its domain role, not the pattern or framework behind it.
- Split code by concern, but do not scatter one workflow across many tiny wrappers.
- Keep mutation, I/O, parsing, validation, and business rules from being tangled together.
- Remove layers that only pass data through.
- Do not generalize for imagined reuse; wait for a real second need.
- Add complexity only for a concrete reason: measured performance, required protocol, or current variation.

## 6. Complexity Smells

- Deep nesting or long condition chains.
- Options bags, mode flags, or booleans that switch behavior.
- Large functions with multiple concerns intertwined.
- Dense one-liners, clever syntax, or heavy chaining that hides intermediate intent.
- Generic helpers, base classes, or interfaces with one real caller.
- Names that are vague, overloaded, or framework-shaped instead of domain-shaped.
- Needing to open multiple files to understand one basic path.
- Wrappers around wrappers that add no meaning.
- Multiple ways to do the same thing in the same codebase.

## 7. Simplification Patterns

- Flatten nested control flow with guard clauses and early returns.
- Rename types, functions, and variables so intent is obvious at the point of use.
- Break a long function into a few concrete phases with clear names.
- Inline a wrong abstraction, then re-extract only the real common part.
- Replace a generic helper with local code when the call sites become clearer.
- Remove pass-through layers and call the real dependency directly.
- Replace mode flags with separate functions or explicit branches at the call site.
- Move stable variation into data tables when it reduces branching without hiding intent.
- Fix one path clearly before adding extensibility.

## 8. Heuristics (Decision Framework)

- Choose readable over concise.
- Choose explicit over abstract until abstraction clearly reduces mental load.
- Choose one direct function over an interface with one implementation.
- If an abstraction needs flags or exceptions to serve its first callers, it is too early or wrong.
- If a reader must hold more than one concern in mind at once, separate them.
- If DRY makes the code harder to follow, prefer the duplicate.
- If the rationale starts with "we might need," stop.
- If extra structure is required for performance or safety, isolate it and document the constraint.
- If the domain is complex, keep the model honest and the surface area small.

## 8. Influencers used

- Brian Kernighan
- Ken Thompson
- Rich Hickey
- Alan Kay
- Rob Pike
