interface Kpi {
  delta: string | null;
  label: string;
  value: string;
}

interface KpiRowProps {
  compareLabel?: string;
  kpis: readonly Kpi[];
  variant: "flat" | "editorial";
}

export function KpiRow({
  kpis,
  variant,
  compareLabel = "vs prior week",
}: KpiRowProps) {
  if (variant === "editorial") {
    return <EditorialKpiRow compareLabel={compareLabel} kpis={kpis} />;
  }
  return <FlatKpiRow compareLabel={compareLabel} kpis={kpis} />;
}

function FlatKpiRow({
  kpis,
  compareLabel,
}: {
  kpis: readonly Kpi[];
  compareLabel: string;
}) {
  return (
    <section className="border-neutral-950/5 border-t border-b py-6">
      <dl className="grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:gap-y-0">
        {kpis.map((kpi, i) => (
          <div
            className={
              i === 0 ? "" : "sm:border-neutral-950/5 sm:border-l sm:pl-6"
            }
            key={kpi.label}
          >
            <dt className="truncate text-muted-foreground text-sm">
              {kpi.label}
            </dt>
            <dd className="mt-3 font-semibold text-4xl tabular-nums tracking-tight">
              {kpi.value}
            </dd>
            <dd className="mt-2 text-muted-foreground text-xs">
              {kpi.delta ? (
                <>
                  <span className="text-emerald-600 tabular-nums">
                    +{kpi.delta}
                  </span>
                  {" · "}
                </>
              ) : null}
              {compareLabel}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function EditorialKpiRow({
  kpis,
  compareLabel,
}: {
  kpis: readonly Kpi[];
  compareLabel: string;
}) {
  const [hero, ...secondary] = kpis;
  if (!hero) {
    return null;
  }
  return (
    <section className="grid grid-cols-1 gap-8 border-neutral-950/5 border-t pt-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
      <div>
        <p className="truncate text-muted-foreground text-sm">{hero.label}</p>
        <p className="mt-3 font-semibold text-5xl tabular-nums tracking-tight sm:text-6xl">
          {hero.value}
        </p>
        <p className="mt-4 text-muted-foreground text-sm">
          {hero.delta ? (
            <>
              <span className="text-emerald-600 tabular-nums">
                +{hero.delta}
              </span>{" "}
            </>
          ) : null}
          {compareLabel}
        </p>
      </div>
      <dl className="grid grid-cols-3 self-end border-neutral-950/5 lg:border-l lg:pl-12">
        {secondary.map((kpi, i) => (
          <div
            className={
              i === 0 ? "" : "border-neutral-950/5 border-l pl-4 sm:pl-6"
            }
            key={kpi.label}
          >
            <dt className="truncate text-muted-foreground text-sm">
              {kpi.label}
            </dt>
            <dd className="mt-3 font-semibold text-2xl tabular-nums tracking-tight sm:text-3xl">
              {kpi.value}
            </dd>
            <dd className="mt-2 text-muted-foreground text-xs">
              {kpi.delta ? (
                <span className="text-emerald-600 tabular-nums">
                  +{kpi.delta}
                </span>
              ) : (
                <span>{compareLabel}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
