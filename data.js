const DASHBOARD_DATA = [
  {
    month: "2026-01",
    users: 1180,
    revenue: 42900,
    sales: 510,
    growth: 3.9,
    categories: { SaaS: 184, Commerce: 121, Services: 96, Enterprise: 109 },
    distribution: { Free: 59, Pro: 27, Enterprise: 14 }
  },
  {
    month: "2026-02",
    users: 1255,
    revenue: 45800,
    sales: 548,
    growth: 4.6,
    categories: { SaaS: 201, Commerce: 128, Services: 105, Enterprise: 114 },
    distribution: { Free: 57, Pro: 29, Enterprise: 14 }
  },
  {
    month: "2026-03",
    users: 1318,
    revenue: 48450,
    sales: 575,
    growth: 5.1,
    categories: { SaaS: 214, Commerce: 136, Services: 108, Enterprise: 117 },
    distribution: { Free: 55, Pro: 30, Enterprise: 15 }
  },
  {
    month: "2026-04",
    users: 1385,
    revenue: 51220,
    sales: 602,
    growth: 5.7,
    categories: { SaaS: 226, Commerce: 145, Services: 112, Enterprise: 119 },
    distribution: { Free: 53, Pro: 31, Enterprise: 16 }
  },
  {
    month: "2026-05",
    users: 1452,
    revenue: 54860,
    sales: 639,
    growth: 6.2,
    categories: { SaaS: 243, Commerce: 151, Services: 118, Enterprise: 127 },
    distribution: { Free: 51, Pro: 32, Enterprise: 17 }
  },
  {
    month: "2026-06",
    users: 1524,
    revenue: 58530,
    sales: 671,
    growth: 6.8,
    categories: { SaaS: 257, Commerce: 159, Services: 123, Enterprise: 132 },
    distribution: { Free: 49, Pro: 33, Enterprise: 18 }
  },
  {
    month: "2026-07",
    users: 1608,
    revenue: 62410,
    sales: 709,
    growth: 7.4,
    categories: { SaaS: 272, Commerce: 166, Services: 130, Enterprise: 141 },
    distribution: { Free: 47, Pro: 34, Enterprise: 19 }
  },
  {
    month: "2026-08",
    users: 1695,
    revenue: 66880,
    sales: 748,
    growth: 7.9,
    categories: { SaaS: 288, Commerce: 177, Services: 136, Enterprise: 147 },
    distribution: { Free: 45, Pro: 35, Enterprise: 20 }
  }
];

const [FIRST_MONTH] = DASHBOARD_DATA;
const LAST_MONTH = DASHBOARD_DATA[DASHBOARD_DATA.length - 1];

export const CATEGORY_OPTIONS = ["All", ...Object.keys(FIRST_MONTH.categories)];

export const DEFAULT_FILTERS = {
  startDate: FIRST_MONTH.month,
  endDate: LAST_MONTH.month,
  category: "All",
  searchText: ""
};

const wait = (ms) => new Promise((resolve) => {
  setTimeout(resolve, ms);
});

const monthLabel = (monthString) =>
  new Date(`${monthString}-01T00:00:00`).toLocaleString("en-US", { month: "short", year: "numeric" });

const monthFullName = (monthString) =>
  new Date(`${monthString}-01T00:00:00`).toLocaleString("en-US", { month: "long" });

const inRange = (record, startDate, endDate) => record.month >= startDate && record.month <= endDate;

const aggregateMap = (records, key) => records.reduce((accumulator, record) => {
  Object.entries(record[key]).forEach(([label, value]) => {
    accumulator[label] = (accumulator[label] || 0) + value;
  });
  return accumulator;
}, {});

const computeSummary = (records, category) => records.reduce((accumulator, record) => {
  const totalCategorySales = Object.values(record.categories).reduce((sum, value) => sum + value, 0);

  if (category === "All") {
    accumulator.users += record.users;
    accumulator.revenue += record.revenue;
    accumulator.sales += record.sales;
  } else {
    const selectedSales = record.categories[category] || 0;
    const ratio = totalCategorySales ? selectedSales / totalCategorySales : 0;
    accumulator.users += Math.round(record.users * ratio);
    accumulator.revenue += Math.round(record.revenue * ratio);
    accumulator.sales += selectedSales;
  }

  accumulator.growth += record.growth;
  return accumulator;
}, { users: 0, revenue: 0, sales: 0, growth: 0 });

const toPercentageDelta = (current, previous) => {
  if (!previous) {
    return 0;
  }
  return Number((((current - previous) / previous) * 100).toFixed(2));
};

const getTopLabelByValue = (valueMap) => {
  const sorted = Object.entries(valueMap).sort((first, second) => second[1] - first[1]);
  return sorted[0] || ["N/A", 0];
};

const filterObjectBySearch = (inputMap, searchText) => {
  if (!searchText) {
    return inputMap;
  }

  const normalized = searchText.toLowerCase();
  return Object.fromEntries(
    Object.entries(inputMap).filter(([label]) => label.toLowerCase().includes(normalized))
  );
};

const buildResponse = (records, category, searchText) => {
  const normalizedSearch = searchText.trim().toLowerCase();
  const searchedRecords = normalizedSearch
    ? records.filter((record) => {
      const searchableText = [
        record.month,
        monthLabel(record.month),
        monthFullName(record.month),
        ...Object.keys(record.categories),
        ...Object.keys(record.distribution)
      ].join(" ").toLowerCase();
      return searchableText.includes(normalizedSearch);
    })
    : records;

  const recordsToUse = searchedRecords;
  const summary = computeSummary(recordsToUse, category);

  const growthAverage = recordsToUse.length ? summary.growth / recordsToUse.length : 0;
  const startIndex = DASHBOARD_DATA.findIndex((record) => record.month === recordsToUse[0]?.month);
  const previousSliceEnd = startIndex;
  const previousSliceStart = Math.max(0, previousSliceEnd - recordsToUse.length);
  const previousRecords = DASHBOARD_DATA.slice(previousSliceStart, previousSliceEnd);
  const previousSummary = previousRecords.length ? computeSummary(previousRecords, category) : null;
  const previousGrowthAverage = previousSummary && previousRecords.length
    ? previousSummary.growth / previousRecords.length
    : 0;

  const categoryMap = aggregateMap(recordsToUse, "categories");
  const categoryAdjustedMap = category === "All" ? categoryMap : { [category]: categoryMap[category] || 0 };
  const categorySearchedMap = filterObjectBySearch(categoryAdjustedMap, normalizedSearch);

  const distributionMap = aggregateMap(recordsToUse, "distribution");
  const distributionSearchedMap = filterObjectBySearch(distributionMap, normalizedSearch);
  const [topCategoryLabel, topCategoryValue] = getTopLabelByValue(categoryAdjustedMap);
  const [topSegmentLabel, topSegmentValue] = getTopLabelByValue(distributionMap);
  const [topMonth] = [...recordsToUse].sort((first, second) => second.sales - first.sales);
  const avgOrderValue = summary.sales ? Number((summary.revenue / summary.sales).toFixed(2)) : 0;

  return {
    summary: {
      users: summary.users,
      revenue: summary.revenue,
      sales: summary.sales,
      growth: Number(growthAverage.toFixed(2))
    },
    summaryDelta: {
      users: previousSummary ? toPercentageDelta(summary.users, previousSummary.users) : 0,
      revenue: previousSummary ? toPercentageDelta(summary.revenue, previousSummary.revenue) : 0,
      sales: previousSummary ? toPercentageDelta(summary.sales, previousSummary.sales) : 0,
      growth: previousSummary ? toPercentageDelta(growthAverage, previousGrowthAverage) : 0
    },
    meta: {
      recordsCount: recordsToUse.length,
      topCategory: { label: topCategoryLabel, value: topCategoryValue },
      topSegment: { label: topSegmentLabel, value: topSegmentValue },
      bestMonth: topMonth ? monthLabel(topMonth.month) : "N/A",
      avgOrderValue
    },
    records: recordsToUse.map((record) => ({
      month: monthLabel(record.month),
      users: record.users,
      revenue: record.revenue,
      sales: record.sales,
      growth: record.growth
    })),
    charts: {
      line: {
        labels: recordsToUse.map((record) => monthLabel(record.month)),
        values: recordsToUse.map((record) => (category === "All" ? record.sales : record.categories[category] || 0))
      },
      bar: {
        labels: Object.keys(categorySearchedMap),
        values: Object.values(categorySearchedMap)
      },
      pie: {
        labels: Object.keys(distributionSearchedMap),
        values: Object.values(distributionSearchedMap)
      }
    }
  };
};

export async function fetchDashboardData(filters) {
  const { startDate, endDate, category, searchText = "" } = filters;

  await wait(950);

  if (!startDate || !endDate || startDate > endDate) {
    throw new Error("Invalid date range selected.");
  }

  const scopedRecords = DASHBOARD_DATA.filter((record) => inRange(record, startDate, endDate));

  return buildResponse(scopedRecords, category, searchText);
}
