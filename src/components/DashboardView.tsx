"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Concert } from "@/types/concert";
import {
  formatCurrency,
  getDashboardStats,
} from "@/lib/concert-metrics";
import { DashboardCharts } from "@/components/DashboardCharts";
import { ExpenseComparison } from "@/components/ExpenseComparison";
import { EmptyState } from "@/components/EmptyState";
import { ConcertSuggestions } from "@/components/ConcertSuggestions";

export function DashboardView() {
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("concerts")
      .select("*")
      .order("concert_date", { ascending: false })
      .then(({ data }) => {
        setConcerts((data as Concert[]) ?? []);
        setLoading(false);
      });
  }, []);

  const stats = getDashboardStats(concerts);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (!stats) {
    return (
      <EmptyState
        message="No concerts logged yet. Add your first concert to start seeing your dashboard."
        actionLabel="Add your first concert"
        actionHref="/app/add"
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total concerts" value={String(stats.totalConcerts)} />
        <StatCard
          title="Total amount spent"
          value={formatCurrency(stats.totalSpent)}
        />
        <StatCard
          title="Average cost per concert"
          value={formatCurrency(stats.avgCost)}
        />
        <StatCard
          title="Average fun rating"
          value={`${stats.avgFun.toFixed(1)} / 10`}
        />
        <StatCard
          title="Average cost per hour"
          value={
            stats.avgCostPerHour !== null
              ? formatCurrency(stats.avgCostPerHour)
              : "—"
          }
        />
        <StatCard
          title="Best value concert"
          value={stats.bestValue?.concert_name ?? "—"}
          hint={
            stats.bestValue?.funPoints != null
              ? `${stats.bestValue.funPoints.toFixed(2)} Fun Points per $100`
              : undefined
          }
        />
        <StatCard
          title="Most expensive concert"
          value={stats.mostExpensive.concert_name}
          hint={formatCurrency(stats.mostExpensive.totalCost)}
        />
        <StatCard
          title="Highest fun rating"
          value={stats.highestFun.concert_name}
          hint={`${stats.highestFun.fun_rating} / 10`}
        />
      </div>

      <ConcertSuggestions concerts={concerts} />

      <ExpenseComparison concerts={concerts} />

      <DashboardCharts concerts={concerts} />
    </div>
  );
}

function StatCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="stat-card-accent">
      <div className="stat-title text-xs sm:text-sm">{title}</div>
      <div className="stat-value text-lg sm:text-xl truncate">{value}</div>
      {hint && <div className="stat-desc text-xs">{hint}</div>}
    </div>
  );
}
