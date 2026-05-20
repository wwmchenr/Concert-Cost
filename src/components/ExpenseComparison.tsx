"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Concert } from "@/types/concert";
import { formatCurrency } from "@/lib/concert-metrics";
import { INDUSTRY_BENCHMARK_NOTE } from "@/lib/industry-benchmarks";
import {
  getExpenseComparisonSummary,
  TRIP_TYPE_LABELS,
  type ConcertExpenseComparison,
} from "@/lib/trip-comparison";

export function ExpenseComparison({ concerts }: { concerts: Concert[] }) {
  const summary = getExpenseComparisonSummary(concerts);
  if (!summary) return null;

  const recentComparisons = [...summary.comparisons]
    .sort(
      (a, b) =>
        new Date(b.concert.concert_date).getTime() -
        new Date(a.concert.concert_date).getTime()
    )
    .slice(0, 6);

  return (
    <section className="space-y-10">
      <div className="border-b border-base-300 pb-4">
        <h3 className="text-xl font-bold">Spending comparisons</h3>
        <p className="text-sm text-base-content/70 mt-1 max-w-3xl">
          See how your costs stack up against your own past trips and against
          typical spending for similar concert trips.
        </p>
      </div>

      <ComparisonBlock
        title="Compared to your past trips"
        description="Uses averages from concerts you have already logged with the same trip type (local, regional, or road trip)."
        block={summary.personal}
        expectedBarLabel="Your typical"
        canShow={summary.canComparePersonal}
        needsMoreDataMessage="Log at least two concerts to compare against your own past trips."
        recentComparisons={recentComparisons}
        source="personal"
      />

      <ComparisonBlock
        title="Compared to typical concert-goers (industry average)"
        description={INDUSTRY_BENCHMARK_NOTE}
        block={summary.industry}
        expectedBarLabel="Industry typical"
        canShow
        recentComparisons={recentComparisons}
        source="industry"
      />
    </section>
  );
}

function ComparisonBlock({
  title,
  description,
  block,
  expectedBarLabel,
  canShow = true,
  needsMoreDataMessage,
  recentComparisons,
  source,
}: {
  title: string;
  description: string;
  block: {
    totalActual: number;
    totalExpected: number;
    totalDifference: number;
    percentVsExpected: number | null;
    aggregateByCategory: { label: string; actual: number; expected: number }[];
  };
  expectedBarLabel: string;
  canShow?: boolean;
  needsMoreDataMessage?: string;
  recentComparisons: ConcertExpenseComparison[];
  source: "personal" | "industry";
}) {
  const chartData = block.aggregateByCategory.map((row) => ({
    name: row.label.length > 12 ? `${row.label.slice(0, 12)}…` : row.label,
    fullName: row.label,
    actual: Math.round(row.actual * 100) / 100,
    expected: Math.round(row.expected * 100) / 100,
  }));

  return (
    <div className="space-y-4 rounded-box border border-base-300 bg-base-100/50 p-4 sm:p-6">
      <div>
        <h4 className="text-lg font-semibold">{title}</h4>
        <p className="text-sm text-base-content/70 mt-1 max-w-3xl">{description}</p>
      </div>

      {!canShow && needsMoreDataMessage ? (
        <div className="alert alert-info">
          <span>{needsMoreDataMessage}</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SummaryStat
              title="What you spent"
              value={formatCurrency(block.totalActual)}
              sub="Total across logged concerts"
            />
            <SummaryStat
              title={expectedBarLabel}
              value={formatCurrency(block.totalExpected)}
              sub={
                source === "personal"
                  ? "Your average for similar trip types"
                  : "Estimated typical for similar trips"
              }
            />
            <SummaryStat
              title="Difference"
              value={formatSignedCurrency(block.totalDifference)}
              sub={
                block.percentVsExpected !== null
                  ? `${block.percentVsExpected >= 0 ? "+" : ""}${block.percentVsExpected.toFixed(0)}% vs ${source === "personal" ? "your typical" : "industry"}`
                  : undefined
              }
              variant={
                block.totalDifference > 0
                  ? "warning"
                  : block.totalDifference < 0
                    ? "success"
                    : "neutral"
              }
            />
          </div>

          {chartData.length > 0 && (
            <div className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body">
                <p className="font-medium text-sm mb-2">
                  You vs. {expectedBarLabel.toLowerCase()} by category
                </p>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData} margin={{ bottom: 8, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(v: number) => formatCurrency(Number(v))}
                    />
                    <Legend />
                    <Bar
                      dataKey="actual"
                      name="You spent"
                      fill="oklch(var(--p))"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="expected"
                      name={expectedBarLabel}
                      fill="oklch(var(--s))"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <p className="font-medium text-sm">By concert</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {recentComparisons.map((comp) => (
                <ConcertComparisonCard
                  key={`${comp.concert.id}-${source}`}
                  comp={comp}
                  source={source}
                  expectedLabel={
                    source === "personal" ? "Your typical" : "Industry typical"
                  }
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SummaryStat({
  title,
  value,
  sub,
  variant = "neutral",
}: {
  title: string;
  value: string;
  sub?: string;
  variant?: "neutral" | "success" | "warning";
}) {
  const border =
    variant === "success"
      ? "border-success/40"
      : variant === "warning"
        ? "border-warning/40"
        : "border-base-300";

  return (
    <div
      className={`stat bg-base-100 shadow-sm border rounded-box p-4 ${border}`}
    >
      <div className="stat-title text-xs">{title}</div>
      <div className="stat-value text-lg">{value}</div>
      {sub && <div className="stat-desc text-xs">{sub}</div>}
    </div>
  );
}

function ConcertComparisonCard({
  comp,
  source,
  expectedLabel,
}: {
  comp: ConcertExpenseComparison;
  source: "personal" | "industry";
  expectedLabel: string;
}) {
  const { concert } = comp;
  const data = comp[source];
  const { expectedMeta } = data;

  const statusBadge =
    data.status === "over"
      ? "badge-warning"
      : data.status === "under"
        ? "badge-success"
        : "badge-ghost";

  const statusText =
    data.status === "over"
      ? `Above ${source === "personal" ? "your avg" : "industry"}`
      : data.status === "under"
        ? `Below ${source === "personal" ? "your avg" : "industry"}`
        : "Near typical";

  return (
    <article className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body gap-3 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h5 className="font-semibold">{concert.concert_name}</h5>
            <p className="text-xs text-base-content/60">
              {TRIP_TYPE_LABELS[comp.tripType]}
            </p>
          </div>
          <span className={`badge ${statusBadge}`}>{statusText}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-base-content/60 text-xs">You spent</p>
            <p className="font-medium">{formatCurrency(data.actualTotal)}</p>
          </div>
          <div>
            <p className="text-base-content/60 text-xs">{expectedLabel}</p>
            <p className="font-medium">{formatCurrency(data.expectedTotal)}</p>
          </div>
        </div>

        <p className="text-xs text-base-content/60">
          {source === "industry" ? (
            <>Industry estimate for {TRIP_TYPE_LABELS[comp.tripType].toLowerCase()}.</>
          ) : expectedMeta.basedOnCount > 0 ? (
            <>
              Based on {expectedMeta.basedOnCount} of your similar{" "}
              {expectedMeta.basedOnCount === 1 ? "concert" : "concerts"}
              {expectedMeta.usedFallback ? " (used your other shows)" : ""}.
            </>
          ) : (
            <>First concert of this trip type — add more to compare to yourself.</>
          )}
        </p>

        {data.categoryRows.length > 0 && (
          <ul className="text-xs space-y-1 border-t border-base-300 pt-2">
            {data.categoryRows.slice(0, 4).map((row) => (
              <li key={row.label} className="flex justify-between gap-2">
                <span>{row.label}</span>
                <span>
                  {formatCurrency(row.actual)}
                  <span className="text-base-content/50">
                    {" "}
                    / {formatCurrency(row.expected)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

function formatSignedCurrency(amount: number): string {
  const prefix = amount > 0 ? "+" : amount < 0 ? "−" : "";
  return `${prefix}${formatCurrency(Math.abs(amount))}`;
}
