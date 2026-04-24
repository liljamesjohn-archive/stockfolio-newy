import { SiteHeader } from "@/components/site-header";

const ranges = ["1W", "1M", "3M", "YTD", "1Y", "All"] as const;
const activeRange = "1M";

const openPositions = [
  {
    symbol: "AAPL",
    instrument: "Common Stock",
    size: "100 sh",
    value: "$19,142",
    unrealized: "+$307",
    unrealizedPct: "+1.63%",
    tone: "positive",
    meta: "9d held",
    kind: "stock",
  },
  {
    symbol: "NVDA",
    instrument: "120/130 Call Spread",
    size: "5 × Jul 19",
    value: "$1,925",
    unrealized: "+$475",
    unrealizedPct: "+32.76%",
    tone: "positive",
    meta: "23d to expiry",
    kind: "option",
  },
  {
    symbol: "TSLA",
    instrument: "200 Put",
    size: "3 × Jun 21",
    value: "$612",
    unrealized: "-$153",
    unrealizedPct: "-20.00%",
    tone: "negative",
    meta: "5d to expiry",
    kind: "option",
  },
  {
    symbol: "MSFT",
    instrument: "Common Stock",
    size: "25 sh",
    value: "$10,468",
    unrealized: "+$88",
    unrealizedPct: "+0.85%",
    tone: "positive",
    meta: "14d held",
    kind: "stock",
  },
  {
    symbol: "SPY",
    instrument: "540/545 Bull Call Spread",
    size: "10 × Jun 14",
    value: "$2,450",
    unrealized: "+$350",
    unrealizedPct: "+16.67%",
    tone: "positive",
    meta: "2d to expiry",
    kind: "option",
  },
] as const;

function greetingForHour(hour: number) {
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 18) {
    return "Good afternoon";
  }
  return "Good evening";
}

export default function Home() {
  const hour = new Date().getHours();
  const greeting = greetingForHour(hour);
  const name = "James";

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-background">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <div className="flex flex-col gap-6">
          <section>
            <h1 className="font-semibold text-3xl tracking-tight sm:text-4xl">
              {greeting}, {name}.
            </h1>
            <p className="mt-2 text-muted-foreground text-sm">
              Here&apos;s your trading overview.
            </p>
          </section>

          <section className="pt-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-semibold text-base tracking-tight">
                Equity Curve
              </h2>
              <div className="flex items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="inline-block h-[2px] w-4 rounded bg-violet-600"
                  />
                  Net P&L
                </span>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="inline-block h-[2px] w-4 rounded bg-muted-foreground/60"
                  />
                  Benchmark (SPY)
                </span>
              </div>
            </div>
            <div
              aria-label="Equity curve chart placeholder"
              className="mt-4 flex h-80 w-full items-center justify-center rounded-md border border-dashed bg-muted/50 text-muted-foreground text-xs"
              role="img"
            >
              Chart placeholder
            </div>
            <div
              className="mt-4 inline-flex items-center gap-0.5 font-medium text-xs"
              role="tablist"
            >
              {ranges.map((r) => (
                <button
                  aria-selected={r === activeRange}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    r === activeRange
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  key={r}
                  role="tab"
                  type="button"
                >
                  {r}
                </button>
              ))}
            </div>
          </section>

          <section className="pt-8">
            <h2 className="font-semibold text-base tracking-tight">
              Open Trades
            </h2>
            {(["stock", "option"] as const).map((kind) => {
              const rows = openPositions.filter((p) => p.kind === kind);
              return (
                <div className="mt-10" key={kind}>
                  <div className="flex items-baseline justify-between gap-6">
                    <p className="text-muted-foreground text-xs uppercase tracking-wider">
                      {kind === "stock" ? "Stocks" : "Options"}{" "}
                      <span className="text-muted-foreground/60">
                        · {rows.length}
                      </span>
                    </p>
                  </div>
                  <ul className="mt-2 divide-y divide-border/60">
                    {rows.map((p) => (
                      <li
                        className="flex items-center justify-between gap-6 py-4"
                        key={p.symbol + p.instrument}
                      >
                        <div className="min-w-0">
                          <p className="font-medium">{p.symbol}</p>
                          <p className="mt-0.5 text-muted-foreground text-xs">
                            {p.instrument} · {p.size} · {p.meta}
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p>{p.value}</p>
                          <p
                            className={`mt-0.5 text-xs ${
                              p.tone === "positive"
                                ? "text-emerald-600"
                                : "text-red-600"
                            }`}
                          >
                            {p.unrealized} · {p.unrealizedPct}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        </div>
      </main>
    </div>
  );
}
