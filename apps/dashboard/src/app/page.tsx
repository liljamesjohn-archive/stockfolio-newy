import { Avatar, AvatarFallback } from "@repo/design-system/avatar";
import { Button } from "@repo/design-system/button";
import { Logo } from "@/components/logo";

const ranges = ["1W", "1M", "3M", "YTD", "1Y", "All"] as const;
const activeRange = "1M";

const nav = [
  { label: "Home", href: "/" },
  { label: "Trades", href: "/trades" },
  { label: "Analysis", href: "/analysis" },
  { label: "Settings", href: "/settings" },
] as const;
const activeNav = "Home";
const portfolioName = "Main Portfolio";

function BellIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function ChevronDownIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="text-muted-foreground"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ChevronsUpDownIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="text-muted-foreground"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
    </svg>
  );
}

function MenuIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

function SlashSep() {
  return (
    <svg
      aria-hidden="true"
      className="text-border"
      fill="none"
      height="20"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1"
      viewBox="0 0 24 24"
      width="20"
    >
      <path d="M16.88 3.549 7.12 20.451" />
    </svg>
  );
}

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
      <header className="pt-8">
        <div className="mx-auto flex h-12 w-full max-w-5xl items-center gap-2 px-6">
          <a aria-label="Homepage" className="flex items-center gap-2" href="/">
            <span className="inline-flex size-5 items-center justify-center text-foreground">
              <Logo />
            </span>
            <span className="font-semibold text-sm tracking-tight">
              Stockfolio
            </span>
          </a>
          <SlashSep />
          <button
            className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted/60"
            type="button"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-emerald-500"
            />
            <span className="font-medium">{portfolioName}</span>
            <ChevronsUpDownIcon />
          </button>
          <div className="ml-auto flex items-center gap-1">
            <Button
              aria-label="Open menu"
              className="lg:hidden"
              size="icon-sm"
              variant="ghost"
            >
              <MenuIcon />
            </Button>
            <Button aria-label="Notifications" size="icon-sm" variant="ghost">
              <BellIcon />
            </Button>
            <button
              aria-label="Account menu"
              className="ml-1 flex items-center gap-1 rounded-full focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
              type="button"
            >
              <Avatar>
                <AvatarFallback>M</AvatarFallback>
              </Avatar>
              <ChevronDownIcon />
            </button>
          </div>
        </div>
        <div className="mx-auto w-full max-w-5xl px-6 pt-6 max-lg:hidden">
          <nav
            aria-label="Primary"
            className="inline-flex items-center gap-0.5 rounded-md bg-muted/60 p-0.5"
          >
            {nav.map((item) => (
              <a
                aria-current={item.label === activeNav ? "page" : undefined}
                className={`rounded px-3 py-1 text-sm transition-colors ${
                  item.label === activeNav
                    ? "bg-background text-foreground shadow-xs ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                href={item.href}
                key={item.label}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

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
