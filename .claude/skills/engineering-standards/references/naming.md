# Naming Conventions

## 1. Definition

Good naming makes code understandable at the point of use.
Choose names that reveal current intent, behavior, and domain meaning without requiring extra explanation.

## 2. Characteristics of Good Names

- Descriptive: says what the thing is, does, or means in this code.
- Unambiguous: has one likely interpretation, not several plausible ones.
- Consistent: uses the same word and pattern for the same concept everywhere.
- Domain-aligned: matches the product, business, or protocol vocabulary the code serves.
- Searchable: easy to grep, pronounce, and discuss with other engineers.

## 3. Rules

- Use intention-revealing names that describe role, behavior, or truth condition.
- Prefer clear, ordinary words over terse, clever, or compressed names.
- Name by domain meaning, not by type, storage, or implementation detail.
- Use the same word for the same concept; do not rotate synonyms.
- Avoid abbreviations unless they are standard in the codebase or domain, such as `id`, `url`, or `html`.
- Do not encode type, scope, or container in the name unless the language convention requires it.
- Match name length to scope: tiny local scopes can support shorter names; exported or shared concepts need fuller names.
- Follow the repo and language naming pattern already in use; do not invent a new convention mid-file.
- Prefer obvious names over clever ones. If a name needs explanation, it is not done.
- Reuse established domain terms and local naming patterns before inventing new words.
- Name for current, concrete behavior, not hypothetical future reuse or extension.
- Give materially different behavior materially different names.
- Keep public names caller-facing; do not leak caching, transport, persistence, or framework details.
- Remove context already provided by the namespace, module, or type.
- For booleans, make the `true` case obvious and avoid negative or double-negative phrasing.

## 4. Naming Patterns by Context

- Variables: name by role and meaning, not type.
  Use `retryCount`, `customerEmail`, `expiresAt`, not `countValue`, `strEmail`, or `data`.
- Functions/methods: use verbs for actions and clear query names for reads.
  Prefer `sendInvoice`, `loadPortfolio`, `isExpired` over `invoice`, `portfolioData`, or `doSend`.
- Classes/types: use nouns or noun phrases for one concept.
  Prefer `PortfolioSnapshot`, `EmailSender`, `RetryPolicy`; avoid `Manager`, `Helper`, `Util`, or `Processor` unless they are precise domain terms.
- Booleans: use predicates that read cleanly at the call site.
  Prefer `isSettled`, `hasOpenOrders`, `shouldRetry`; avoid `settledFlag`, `openOrdersCheck`, or `notReady`.
- Collections: use plural names for many items and singular names for one item.
  Prefer `positions`, `users`, `pendingOrders`; inside loops use `position`, `user`, `order`.
- Constants: name the meaning of the fixed value, not just the literal.
  Prefer `MAX_RETRY_ATTEMPTS`, `DEFAULT_TIMEZONE`, `SESSION_TTL_MINUTES`, following the local case convention.

## 5. Anti-Patterns

- Vague names: `data`, `thing`, `value`, `item`, `stuff`.
- Misleading names: the name implies behavior the code does not have.
- Overly generic names: `process`, `handle`, `service`, `manager`, `helper`, `util`.
- Excessive abbreviations: `cfg`, `usr`, `msg`, `respObj`, `tmpVal`.
- Type encoding: `userListArray`, `strName`, `mapOfUsers`.
- Synonym drift: `delete`, `remove`, `clear`, and `purge` used for the same action.
- Redundant context: `queue.queueCapacity`, `user.userName`, `order.orderId`.
- Speculative naming: `Base`, `Abstract`, `Generic`, `Future`, `Extensible` without a current need.

## 6. Refactoring Names

- Rename as soon as understanding improves; naming is normal refactoring, not cosmetic churn.
- Replace vague or overloaded words with the precise domain term.
- Remove noise words that add no meaning: `data`, `info`, `object`, `manager`, `helper`.
- Shorten overly long names only after the meaning still survives local reading.
- Align related names together: type, fields, methods, and parameters should share one vocabulary.
- Use mechanical rename tools for shared or public symbols so behavior stays unchanged while names improve.
- If a name is hard to choose, reconsider the design; the abstraction may be carrying more than one idea.

## 7. Heuristics

- Would a new engineer understand this name without opening several more files?
- Does this name describe current behavior rather than future ambition?
- Is this the most specific clear term available in the domain?
- Would the call site read naturally out loud?
- Does the `true` case of this boolean read cleanly?
- Am I repeating context the namespace already supplies?
- Am I inventing a new word for an existing concept?
- If this name needs a comment to explain it, is the name or the design wrong?

## 8. Influencers used

- Guido van Rossum
- Robert C. Martin
- Brian Kernighan
- Martin Fowler
- Joshua Bloch
