# Simplicity First

Load this when the implementation is drifting toward abstractions, configuration, or future-proofing that the current request does not require.

## Default Move

- Start with the smallest function, route, component, or edit that solves the stated problem.
- Add abstractions only after a second concrete use case creates real duplication or fragility.
- Add caching, async orchestration, or extension points only when the request or measured behavior requires them.

## Common Smells

- A strategy or plugin system for one branch of behavior.
- Config objects or flags with only one caller.
- Optional validation, analytics, or notification paths nobody asked for.
- Shared state infrastructure for UI that only exists in one component.

## Example 1: Over-abstraction in a Service

**User Request:** "Add a function to calculate discount"

**Before**

```ts
type DiscountKind = "percentage";

interface DiscountStrategy {
  calculate(amount: number): number;
}

class PercentageDiscount implements DiscountStrategy {
  public constructor(private readonly percentage: number) {}

  public calculate(amount: number): number {
    return amount * (this.percentage / 100);
  }
}

type DiscountConfig = {
  maxDiscount?: number;
  minimumPurchase?: number;
  strategy: DiscountStrategy;
};

export class DiscountCalculator {
  public constructor(private readonly config: DiscountConfig) {}

  public apply(amount: number): number {
    if (amount < (this.config.minimumPurchase ?? 0)) {
      return 0;
    }

    const discount = this.config.strategy.calculate(amount);
    return Math.min(discount, this.config.maxDiscount ?? discount);
  }
}
```

This creates a framework for one behavior instead of solving the request directly.

**After**

```ts
export const calculateDiscount = (amount: number, percentage: number): number => {
  return amount * (percentage / 100);
};
```

Add a strategy layer only when the code actually needs multiple discount rules.

## Example 2: Shared State Built Too Early

**User Request:** "Add a dismissible upgrade banner"

**Before**

```ts
type BannerState = {
  dismissed: boolean;
};

class BannerStore {
  private state: BannerState = { dismissed: false };
  private listeners = new Set<(state: BannerState) => void>();

  subscribe(listener: (state: BannerState) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  dismiss() {
    this.state = { dismissed: true };
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}

export const bannerStore = new BannerStore();
```

This adds shared state and architecture before there is evidence the banner needs to live anywhere beyond one screen.

**After**

```ts
type UpgradeBanner = {
  dismissed: boolean;
  dismiss: () => void;
};

export const createUpgradeBanner = (): UpgradeBanner => {
  let dismissed = false;

  return {
    get dismissed() {
      return dismissed;
    },
    dismiss() {
      dismissed = true;
    },
  };
};
```

Promote the banner to shared state only if multiple screens or persistence requirements make that complexity real.

## Self-check

- Can the solution be expressed with fewer moving parts and the same behavior?
- Did I add any option, abstraction, or defensive logic that no current caller needs?
- If I removed the extra machinery, would the requested behavior still be fully satisfied?