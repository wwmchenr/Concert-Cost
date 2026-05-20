"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Concert } from "@/types/concert";
import {
  formatCurrency,
  getAggregatedCategorySpending,
  getFunPointsPer100,
  getTotalCost,
} from "@/lib/concert-metrics";

const CHART_COLORS = [
  "oklch(var(--p))",
  "oklch(var(--s))",
  "oklch(var(--a))",
  "oklch(var(--in))",
  "oklch(var(--su))",
  "oklch(var(--wa))",
  "oklch(var(--er))",
];

function truncateLabel(label: string, max = 14) {
  return label.length > max ? `${label.slice(0, max)}…` : label;
}

export function DashboardCharts({ concerts }: { concerts: Concert[] }) {
  const categoryData = getAggregatedCategorySpending(concerts);

  const byConcert = concerts.map((c) => {
    const total = getTotalCost(c);
    const funPoints = getFunPointsPer100(c.fun_rating, total);
    return {
      name: truncateLabel(c.concert_name),
      fullName: c.concert_name,
      totalCost: total,
      funRating: c.fun_rating,
      funPoints: funPoints ?? 0,
    };
  });

  if (concerts.length === 0) return null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <ChartCard title="Spending by cost category">
        {categoryData.length === 0 ? (
          <p className="text-sm text-base-content/60 p-4">No cost data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {categoryData.map((_, i) => (
                  <Cell
                    key={i}
                    fill={CHART_COLORS[i % CHART_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard title="Total cost by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 48 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-35}
              textAnchor="end"
              interval={0}
              height={60}
              tick={{ fontSize: 11 }}
            />
            <YAxis tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(v: number) => formatCurrency(v)}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
            />
            <Bar dataKey="totalCost" fill="oklch(var(--p))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fun rating by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 48 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-35}
              textAnchor="end"
              interval={0}
              height={60}
              tick={{ fontSize: 11 }}
            />
            <YAxis domain={[0, 10]} ticks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} />
            <Tooltip
              formatter={(v: number) => `${v} / 10`}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
            />
            <Bar dataKey="funRating" fill="oklch(var(--s))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fun Points per $100 by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 48 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-35}
              textAnchor="end"
              interval={0}
              height={60}
              tick={{ fontSize: 11 }}
            />
            <YAxis />
            <Tooltip
              formatter={(v: number) => v.toFixed(2)}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
            />
            <Bar dataKey="funPoints" fill="oklch(var(--a))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card bg-base-100 shadow-md border border-base-300">
      <div className="card-body">
        <h3 className="card-title text-base mb-2">{title}</h3>
        {children}
      </div>
    </div>
  );
}
