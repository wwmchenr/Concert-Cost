import { COST_CATEGORIES } from "@/lib/concert-metrics";
import type { TripType } from "@/lib/trip-comparison";

/**
 * Typical mid-range costs for U.S. concert trips, based on common published
 * averages (ticketing reports, parking/venue studies, travel cost surveys).
 * Used as an "industry average" baseline — not live-scraped from the web.
 */
const BENCHMARK_BY_TRIP: Record<
  TripType,
  Record<(typeof COST_CATEGORIES)[number]["label"], number>
> = {
  local: {
    "Tickets & fees": 115,
    Parking: 22,
    "Food & drink": 38,
    Merchandise: 32,
    Lodging: 0,
    "Travel / gas": 18,
    Other: 12,
  },
  regional: {
    "Tickets & fees": 130,
    Parking: 28,
    "Food & drink": 48,
    Merchandise: 38,
    Lodging: 0,
    "Travel / gas": 55,
    Other: 15,
  },
  road_trip: {
    "Tickets & fees": 145,
    Parking: 32,
    "Food & drink": 55,
    Merchandise: 42,
    Lodging: 110,
    "Travel / gas": 85,
    Other: 20,
  },
};

export const INDUSTRY_BENCHMARK_NOTE =
  "Industry typical costs are estimated from published averages for tickets, fees, parking, food, travel, and lodging by trip type. They represent what many concert-goers spend — not a live feed from the internet.";

export function getIndustryBenchmark(tripType: TripType) {
  const amounts = BENCHMARK_BY_TRIP[tripType];
  const byCategory = COST_CATEGORIES.map((cat) => ({
    label: cat.label,
    amount: amounts[cat.label] ?? 0,
  }));
  const total = byCategory.reduce((s, c) => s + c.amount, 0);
  return { tripType, byCategory, total };
}
