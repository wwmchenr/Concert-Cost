import type { Concert } from "@/types/concert";
import {
  COST_CATEGORIES,
  getTotalCost,
  parseNumber,
} from "@/lib/concert-metrics";
import { getIndustryBenchmark } from "@/lib/industry-benchmarks";

export type TripType = "local" | "regional" | "road_trip";

export const TRIP_TYPE_LABELS: Record<TripType, string> = {
  local: "Local show (under 50 mi)",
  regional: "Regional trip (50–150 mi)",
  road_trip: "Road trip / overnight (150+ mi or lodging)",
};

export function getTripType(concert: Concert): TripType {
  const distance = parseNumber(concert.distance_from_home);
  const lodging = parseNumber(concert.lodging_cost);

  if (lodging > 0 || distance >= 150) return "road_trip";
  if (distance >= 50) return "regional";
  return "local";
}

export type ExpectedCosts = {
  total: number;
  byCategory: { label: string; amount: number }[];
  basedOnCount: number;
  tripType: TripType;
  usedFallback: boolean;
};

function averageCosts(concerts: Concert[]): ExpectedCosts | null {
  if (concerts.length === 0) return null;

  const tripType = getTripType(concerts[0]);
  const categoryTotals = COST_CATEGORIES.map((cat) => ({
    label: cat.label,
    sum: concerts.reduce(
      (s, c) =>
        s + cat.keys.reduce((k, key) => k + parseNumber(c[key]), 0),
      0
    ),
  }));

  const n = concerts.length;
  return {
    tripType,
    basedOnCount: n,
    usedFallback: false,
    total: concerts.reduce((s, c) => s + getTotalCost(c), 0) / n,
    byCategory: categoryTotals.map((c) => ({
      label: c.label,
      amount: c.sum / n,
    })),
  };
}

export function getExpectedForConcert(
  concert: Concert,
  allConcerts: Concert[]
): ExpectedCosts {
  const tripType = getTripType(concert);
  const sameType = allConcerts.filter(
    (c) => c.id !== concert.id && getTripType(c) === tripType
  );

  const fromSimilar = averageCosts(sameType);
  if (fromSimilar && fromSimilar.basedOnCount >= 1) {
    return fromSimilar;
  }

  const others = allConcerts.filter((c) => c.id !== concert.id);
  const fallback = averageCosts(others);
  if (fallback) {
    return { ...fallback, tripType, usedFallback: true };
  }

  return {
    tripType,
    basedOnCount: 0,
    usedFallback: true,
    total: getTotalCost(concert),
    byCategory: COST_CATEGORIES.map((cat) => ({
      label: cat.label,
      amount: cat.keys.reduce((s, key) => s + parseNumber(concert[key]), 0),
    })),
  };
}

export function getIndustryExpectedForConcert(concert: Concert): ExpectedCosts {
  const tripType = getTripType(concert);
  const benchmark = getIndustryBenchmark(tripType);
  return {
    tripType,
    basedOnCount: 0,
    usedFallback: false,
    total: benchmark.total,
    byCategory: benchmark.byCategory,
  };
}

export type SpendingComparison = {
  actualTotal: number;
  expectedTotal: number;
  difference: number;
  percentVsExpected: number | null;
  status: "under" | "over" | "on_track";
  categoryRows: {
    label: string;
    actual: number;
    expected: number;
    difference: number;
  }[];
};

function buildComparison(
  concert: Concert,
  expectedMeta: ExpectedCosts
): SpendingComparison {
  const actualTotal = getTotalCost(concert);
  const expectedTotal = expectedMeta.total;
  const difference = actualTotal - expectedTotal;
  const percentVsExpected =
    expectedTotal > 0 ? (difference / expectedTotal) * 100 : null;

  let status: SpendingComparison["status"] = "on_track";
  if (percentVsExpected !== null) {
    if (percentVsExpected > 10) status = "over";
    else if (percentVsExpected < -10) status = "under";
  }

  const categoryRows = COST_CATEGORIES.map((cat) => {
    const actual = cat.keys.reduce((s, key) => s + parseNumber(concert[key]), 0);
    const expected =
      expectedMeta.byCategory.find((e) => e.label === cat.label)?.amount ?? 0;
    return {
      label: cat.label,
      actual,
      expected,
      difference: actual - expected,
    };
  }).filter((r) => r.actual > 0 || r.expected > 0);

  return {
    actualTotal,
    expectedTotal,
    difference,
    percentVsExpected,
    status,
    categoryRows,
  };
}

export type ConcertExpenseComparison = {
  concert: Concert;
  tripType: TripType;
  personal: SpendingComparison & { expectedMeta: ExpectedCosts };
  industry: SpendingComparison & { expectedMeta: ExpectedCosts };
};

export function getConcertExpenseComparison(
  concert: Concert,
  allConcerts: Concert[]
): ConcertExpenseComparison {
  const personalMeta = getExpectedForConcert(concert, allConcerts);
  const industryMeta = getIndustryExpectedForConcert(concert);

  return {
    concert,
    tripType: getTripType(concert),
    personal: {
      ...buildComparison(concert, personalMeta),
      expectedMeta: personalMeta,
    },
    industry: {
      ...buildComparison(concert, industryMeta),
      expectedMeta: industryMeta,
    },
  };
}

function aggregateCategoryRows(
  comparisons: ConcertExpenseComparison[],
  source: "personal" | "industry"
) {
  const categoryMap = new Map<string, { actual: number; expected: number }>();
  for (const comp of comparisons) {
    const block = comp[source];
    for (const row of block.categoryRows) {
      const cur = categoryMap.get(row.label) ?? { actual: 0, expected: 0 };
      categoryMap.set(row.label, {
        actual: cur.actual + row.actual,
        expected: cur.expected + row.expected,
      });
    }
  }
  return Array.from(categoryMap.entries())
    .map(([label, v]) => ({ label, ...v }))
    .filter((c) => c.actual > 0 || c.expected > 0)
    .sort((a, b) => b.actual - a.actual);
}

function summarizeBlock(
  comparisons: ConcertExpenseComparison[],
  source: "personal" | "industry"
) {
  const totalActual = comparisons.reduce(
    (s, c) => s + c[source].actualTotal,
    0
  );
  const totalExpected = comparisons.reduce(
    (s, c) => s + c[source].expectedTotal,
    0
  );
  const totalDifference = totalActual - totalExpected;
  const percentVsExpected =
    totalExpected > 0 ? (totalDifference / totalExpected) * 100 : null;

  return {
    totalActual,
    totalExpected,
    totalDifference,
    percentVsExpected,
    aggregateByCategory: aggregateCategoryRows(comparisons, source),
  };
}

export type ExpenseComparisonSummary = {
  concertsCompared: number;
  canComparePersonal: boolean;
  comparisons: ConcertExpenseComparison[];
  personal: ReturnType<typeof summarizeBlock>;
  industry: ReturnType<typeof summarizeBlock>;
};

export function getExpenseComparisonSummary(
  concerts: Concert[]
): ExpenseComparisonSummary | null {
  if (concerts.length === 0) return null;

  const comparisons = concerts.map((c) =>
    getConcertExpenseComparison(c, concerts)
  );

  return {
    concertsCompared: concerts.length,
    canComparePersonal: concerts.length >= 2,
    comparisons,
    personal: summarizeBlock(comparisons, "personal"),
    industry: summarizeBlock(comparisons, "industry"),
  };
}
