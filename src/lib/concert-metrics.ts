import type { Concert, CostFields } from "@/types/concert";

export const COST_FIELD_KEYS: (keyof CostFields)[] = [
  "ticket_cost",
  "ticket_fees",
  "parking_cost",
  "food_drink_cost",
  "merchandise_cost",
  "lodging_cost",
  "travel_cost",
  "other_cost",
];

export function parseNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  const n = typeof value === "number" ? value : parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

export function getTotalCost(concert: Partial<CostFields>): number {
  return COST_FIELD_KEYS.reduce(
    (sum, key) => sum + parseNumber(concert[key]),
    0
  );
}

export function getCostPerHour(
  totalCost: number,
  hoursAtEvent: number | string | null | undefined
): number | null {
  const hours = parseNumber(hoursAtEvent);
  if (hours <= 0) return null;
  return totalCost / hours;
}

export function getFunPointsPer100(
  funRating: number,
  totalCost: number
): number | null {
  if (totalCost <= 0) return null;
  return (funRating / totalCost) * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const [year, month, day] = dateStr.split("T")[0].split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export type CostCategory = {
  label: string;
  amount: number;
  keys: (keyof CostFields)[];
};

export const COST_CATEGORIES: CostCategory[] = [
  { label: "Tickets & fees", amount: 0, keys: ["ticket_cost", "ticket_fees"] },
  { label: "Parking", amount: 0, keys: ["parking_cost"] },
  { label: "Food & drink", amount: 0, keys: ["food_drink_cost"] },
  { label: "Merchandise", amount: 0, keys: ["merchandise_cost"] },
  { label: "Lodging", amount: 0, keys: ["lodging_cost"] },
  { label: "Travel / gas", amount: 0, keys: ["travel_cost"] },
  { label: "Other", amount: 0, keys: ["other_cost"] },
];

export function getCategoryBreakdown(concert: Partial<CostFields>) {
  return COST_CATEGORIES.map((cat) => ({
    label: cat.label,
    amount: cat.keys.reduce((sum, key) => sum + parseNumber(concert[key]), 0),
  })).filter((c) => c.amount > 0);
}

export function getTopCategories(
  concert: Partial<CostFields>,
  limit = 3
): { label: string; amount: number }[] {
  return getCategoryBreakdown(concert)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}

export function getAggregatedCategorySpending(concerts: Concert[]) {
  const totals = new Map<string, number>();
  for (const cat of COST_CATEGORIES) {
    totals.set(cat.label, 0);
  }
  for (const concert of concerts) {
    for (const { label, amount } of getCategoryBreakdown(concert)) {
      totals.set(label, (totals.get(label) ?? 0) + amount);
    }
  }
  return Array.from(totals.entries())
    .map(([name, value]) => ({ name, value }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);
}

export function getDashboardStats(concerts: Concert[]) {
  if (concerts.length === 0) {
    return null;
  }

  const enriched = concerts.map((c) => {
    const totalCost = getTotalCost(c);
    const costPerHour = getCostPerHour(totalCost, c.hours_at_event);
    const funPoints = getFunPointsPer100(c.fun_rating, totalCost);
    return { ...c, totalCost, costPerHour, funPoints };
  });

  const totalSpent = enriched.reduce((s, c) => s + c.totalCost, 0);
  const avgCost = totalSpent / concerts.length;
  const avgFun =
    enriched.reduce((s, c) => s + c.fun_rating, 0) / concerts.length;

  const withCostPerHour = enriched.filter((c) => c.costPerHour !== null);
  const avgCostPerHour =
    withCostPerHour.length > 0
      ? withCostPerHour.reduce((s, c) => s + (c.costPerHour ?? 0), 0) /
        withCostPerHour.length
      : null;

  const withFunPoints = enriched.filter((c) => c.funPoints !== null);
  const bestValue =
    withFunPoints.length > 0
      ? withFunPoints.reduce((best, c) =>
          (c.funPoints ?? 0) > (best.funPoints ?? 0) ? c : best
        )
      : null;

  const mostExpensive = enriched.reduce((best, c) =>
    c.totalCost > best.totalCost ? c : best
  );

  const highestFun = enriched.reduce((best, c) =>
    c.fun_rating > best.fun_rating ? c : best
  );

  return {
    totalConcerts: concerts.length,
    totalSpent,
    avgCost,
    avgFun,
    avgCostPerHour,
    bestValue,
    mostExpensive,
    highestFun,
    enriched,
  };
}
