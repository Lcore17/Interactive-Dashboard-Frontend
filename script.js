import { CATEGORY_OPTIONS, DEFAULT_FILTERS, fetchDashboardData } from "./data.js";

const STORAGE_KEY = "analytics-dashboard-preferences";
const VALID_PRESETS = ["custom", "3m", "6m", "all"];
const TOAST_DURATION_MS = 2200;

const appRoot = document.getElementById("appRoot");
const menuToggle = document.getElementById("menuToggle");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const themeToggle = document.getElementById("themeToggle");
const profileButton = document.getElementById("profileButton");
const searchInput = document.getElementById("searchInput");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const categoryFilter = document.getElementById("categoryFilter");
const rangePreset = document.getElementById("rangePreset");
const resetButton = document.getElementById("resetButton");
const exportButton = document.getElementById("exportButton");
const retryButton = document.getElementById("retryButton");
const navButtons = [...document.querySelectorAll(".nav-item[data-view]")];

const contentHero = document.getElementById("contentHero");
const filtersSection = document.getElementById("filtersSection");
const actionRow = document.getElementById("actionRow");
const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const emptyState = document.getElementById("emptyState");
const dashboardContent = document.getElementById("dashboardContent");
const reportsView = document.getElementById("reportsView");
const analyticsView = document.getElementById("analyticsView");
const settingsView = document.getElementById("settingsView");
const lastUpdated = document.getElementById("lastUpdated");
const insightsList = document.getElementById("insightsList");
const snapshotBody = document.getElementById("snapshotBody");
const toast = document.getElementById("toast");
const generateReportBtn = document.getElementById("generateReportBtn");
const emailReportBtn = document.getElementById("emailReportBtn");
const forecastRange = document.getElementById("forecastRange");
const forecastValue = document.getElementById("forecastValue");
const forecastResult = document.getElementById("forecastResult");
const forecastApplyBtn = document.getElementById("forecastApplyBtn");
const compactModeBtn = document.getElementById("compactModeBtn");
const motionModeBtn = document.getElementById("motionModeBtn");

const usersValue = document.getElementById("usersValue");
const revenueValue = document.getElementById("revenueValue");
const salesValue = document.getElementById("salesValue");
const growthValue = document.getElementById("growthValue");
const usersTrend = document.getElementById("usersTrend");
const revenueTrend = document.getElementById("revenueTrend");
const salesTrend = document.getElementById("salesTrend");
const growthTrend = document.getElementById("growthTrend");

const linePanel = document.getElementById("linePanel");
const barPanel = document.getElementById("barPanel");
const piePanel = document.getElementById("piePanel");

const allAvailableMonths = buildMonthRange(DEFAULT_FILTERS.startDate, DEFAULT_FILTERS.endDate);

const state = {
  filters: {
    ...DEFAULT_FILTERS,
    rangePreset: "all"
  },
  theme: "light",
  currentView: "dashboard",
  compactMode: false,
  reducedMotion: false,
  requestId: 0,
  toastTimer: null,
  lastResponse: null,
  charts: {
    line: null,
    bar: null,
    pie: null
  },
  searchTimer: null
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const numberFormatter = new Intl.NumberFormat("en-US");

function buildMonthRange(startMonth, endMonth) {
  const months = [];
  const pointer = new Date(`${startMonth}-01T00:00:00`);
  const end = new Date(`${endMonth}-01T00:00:00`);

  while (pointer <= end) {
    const year = pointer.getFullYear();
    const month = String(pointer.getMonth() + 1).padStart(2, "0");
    months.push(`${year}-${month}`);
    pointer.setMonth(pointer.getMonth() + 1);
  }

  return months;
}

function applyMonthRangeByCount(monthCount) {
  const end = allAvailableMonths[allAvailableMonths.length - 1];
  const startIndex = Math.max(0, allAvailableMonths.length - monthCount);
  const start = allAvailableMonths[startIndex];

  state.filters.startDate = start;
  state.filters.endDate = end;
}

function inferPresetFromDates() {
  if (
    state.filters.startDate === DEFAULT_FILTERS.startDate
    && state.filters.endDate === DEFAULT_FILTERS.endDate
  ) {
    return "all";
  }

  const length = buildMonthRange(state.filters.startDate, state.filters.endDate).length;
  if (length === 3 && state.filters.endDate === DEFAULT_FILTERS.endDate) {
    return "3m";
  }

  if (length === 6 && state.filters.endDate === DEFAULT_FILTERS.endDate) {
    return "6m";
  }

  return "custom";
}

function readPreferences() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!parsed || typeof parsed !== "object") {
      return;
    }

    state.theme = parsed.theme || state.theme;
    state.filters = {
      ...state.filters,
      ...(parsed.filters || {})
    };

    if (!VALID_PRESETS.includes(state.filters.rangePreset)) {
      state.filters.rangePreset = "all";
    }

    if (["dashboard", "reports", "analytics", "settings"].includes(parsed.currentView)) {
      state.currentView = parsed.currentView;
    }

    state.compactMode = Boolean(parsed.compactMode);
    state.reducedMotion = Boolean(parsed.reducedMotion);

    if (!CATEGORY_OPTIONS.includes(state.filters.category)) {
      state.filters.category = "All";
    }

    const datePattern = /^\d{4}-\d{2}$/;
    if (!datePattern.test(state.filters.startDate) || !datePattern.test(state.filters.endDate)) {
      state.filters.startDate = DEFAULT_FILTERS.startDate;
      state.filters.endDate = DEFAULT_FILTERS.endDate;
      state.filters.rangePreset = "all";
    }

    if (typeof parsed.sidebarCollapsed === "boolean" && window.innerWidth > 900) {
      appRoot.classList.toggle("sidebar-collapsed", parsed.sidebarCollapsed);
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function writePreferences() {
  const payload = {
    theme: state.theme,
    currentView: state.currentView,
    compactMode: state.compactMode,
    reducedMotion: state.reducedMotion,
    filters: state.filters,
    sidebarCollapsed: appRoot.classList.contains("sidebar-collapsed")
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function applyModePreferences() {
  document.body.classList.toggle("compact-mode", state.compactMode);
  document.body.classList.toggle("reduce-motion", state.reducedMotion);
}

function setDashboardVisibility(visible) {
  [contentHero, filtersSection, actionRow].forEach((element) => {
    element.classList.toggle("hidden", !visible);
  });
}

function hideAllViewPanels() {
  [reportsView, analyticsView, settingsView].forEach((section) => {
    section.classList.add("hidden");
  });
}

function updateForecastPreview() {
  const uplift = Number(forecastRange.value);
  forecastValue.textContent = `${uplift}%`;

  const baseRevenue = state.lastResponse?.summary?.revenue || 0;
  if (!baseRevenue) {
    forecastResult.textContent = "Projected revenue impact will appear after dashboard data loads.";
    return;
  }

  const projected = Math.round(baseRevenue * (1 + uplift / 100));
  forecastResult.textContent = `Projected revenue: ${currencyFormatter.format(projected)} (base ${currencyFormatter.format(baseRevenue)}).`;
}

function switchView(nextView) {
  state.currentView = nextView;
  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === nextView);
  });

  hideAllViewPanels();

  if (nextView === "dashboard") {
    setDashboardVisibility(true);
    renderDashboard();
  } else {
    setDashboardVisibility(false);
    loadingState.classList.add("hidden");
    errorState.classList.add("hidden");
    emptyState.classList.add("hidden");
    dashboardContent.classList.add("hidden");

    if (nextView === "reports") {
      reportsView.classList.remove("hidden");
    }

    if (nextView === "analytics") {
      analyticsView.classList.remove("hidden");
      updateForecastPreview();
    }

    if (nextView === "settings") {
      settingsView.classList.remove("hidden");
    }
  }

  writePreferences();
  closeMobileSidebar();
}

function setTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "Use Light Mode" : "Use Dark Mode";
}

function populateCategoryOptions() {
  categoryFilter.innerHTML = CATEGORY_OPTIONS
    .map((option) => `<option value="${option}">${option}</option>`)
    .join("");
}

function syncFilterInputs() {
  startDateInput.value = state.filters.startDate;
  endDateInput.value = state.filters.endDate;
  categoryFilter.value = state.filters.category;
  searchInput.value = state.filters.searchText;
  rangePreset.value = state.filters.rangePreset;
}

function showLoading() {
  if (state.currentView !== "dashboard") {
    return;
  }
  loadingState.classList.remove("hidden");
  errorState.classList.add("hidden");
  emptyState.classList.add("hidden");
  dashboardContent.classList.add("hidden");
}

function showError() {
  if (state.currentView !== "dashboard") {
    return;
  }
  loadingState.classList.add("hidden");
  errorState.classList.remove("hidden");
  emptyState.classList.add("hidden");
  dashboardContent.classList.add("hidden");
}

function showEmpty() {
  if (state.currentView !== "dashboard") {
    return;
  }
  loadingState.classList.add("hidden");
  errorState.classList.add("hidden");
  emptyState.classList.remove("hidden");
  dashboardContent.classList.add("hidden");
}

function showContent() {
  if (state.currentView !== "dashboard") {
    return;
  }
  loadingState.classList.add("hidden");
  errorState.classList.add("hidden");
  emptyState.classList.add("hidden");
  dashboardContent.classList.remove("hidden");
}

function isDataEmpty(data) {
  const hasLinePoints = data.charts.line.values.length > 0;
  const hasBars = data.charts.bar.values.some((value) => value > 0);
  const hasSlices = data.charts.pie.values.some((value) => value > 0);
  return !(hasLinePoints && hasBars && hasSlices);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  if (state.toastTimer) {
    clearTimeout(state.toastTimer);
  }

  state.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, TOAST_DURATION_MS);
}

function getTrendClass(value) {
  if (value > 0) {
    return "positive";
  }

  if (value < 0) {
    return "negative";
  }

  return "neutral";
}

function setTrendBadge(element, value) {
  element.textContent = `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
  element.classList.remove("positive", "negative", "neutral");
  element.classList.add(getTrendClass(value));
}

function animateNumber(element, targetValue, formatFn, duration = 520) {
  const start = Number(element.dataset.currentValue || 0);
  const delta = targetValue - start;
  const startTime = performance.now();

  const render = (time) => {
    const progress = Math.min((time - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const currentValue = start + (delta * eased);
    element.textContent = formatFn(currentValue);

    if (progress < 1) {
      requestAnimationFrame(render);
      return;
    }

    element.dataset.currentValue = String(targetValue);
    element.textContent = formatFn(targetValue);
  };

  requestAnimationFrame(render);
}

function updateSummaryCards(summary, summaryDelta) {
  animateNumber(usersValue, summary.users, (value) => numberFormatter.format(Math.round(value)));
  animateNumber(revenueValue, summary.revenue, (value) => currencyFormatter.format(Math.round(value)));
  animateNumber(salesValue, summary.sales, (value) => numberFormatter.format(Math.round(value)));
  animateNumber(growthValue, summary.growth, (value) => `${value.toFixed(2)}%`);

  setTrendBadge(usersTrend, summaryDelta.users);
  setTrendBadge(revenueTrend, summaryDelta.revenue);
  setTrendBadge(salesTrend, summaryDelta.sales);
  setTrendBadge(growthTrend, summaryDelta.growth);
}

function getChartOptions() {
  const gridColor = getComputedStyle(document.documentElement).getPropertyValue("--border-color").trim();
  const textColor = getComputedStyle(document.documentElement).getPropertyValue("--text-muted").trim();
  return { gridColor, textColor };
}

function setPanelsUpdating(isUpdating) {
  [linePanel, barPanel, piePanel].forEach((panel) => {
    panel.classList.toggle("updating", isUpdating);
  });
}

function updateInsights(meta, summaryDelta) {
  const insights = [
    {
      title: "Top-performing category",
      detail: `${meta.topCategory.label} generated ${numberFormatter.format(meta.topCategory.value)} sales in selected scope.`
    },
    {
      title: "Highest sales month",
      detail: `${meta.bestMonth} delivered the strongest monthly performance.`
    },
    {
      title: "Dominant user segment",
      detail: `${meta.topSegment.label} leads distribution with ${numberFormatter.format(meta.topSegment.value)} users.`
    },
    {
      title: "Average order value",
      detail: `${currencyFormatter.format(meta.avgOrderValue)} per sale, with growth trend at ${summaryDelta.growth > 0 ? "+" : ""}${summaryDelta.growth.toFixed(2)}%.`
    }
  ];

  insightsList.innerHTML = insights
    .map((insight) => `
      <li>
        <strong>${insight.title}</strong>
        <span>${insight.detail}</span>
      </li>
    `)
    .join("");
}

function updateSnapshotTable(records) {
  if (!records.length) {
    snapshotBody.innerHTML = '<tr><td colspan="5">No data for selected filters.</td></tr>';
    return;
  }

  snapshotBody.innerHTML = records
    .slice(-6)
    .reverse()
    .map((record) => {
      const growthClass = record.growth >= 0 ? "positive" : "negative";
      const growthPrefix = record.growth > 0 ? "+" : "";

      return `
        <tr>
          <td>${record.month}</td>
          <td>${numberFormatter.format(record.users)}</td>
          <td>${currencyFormatter.format(record.revenue)}</td>
          <td>${numberFormatter.format(record.sales)}</td>
          <td class="growth-cell ${growthClass}">${growthPrefix}${record.growth.toFixed(2)}%</td>
        </tr>
      `;
    })
    .join("");
}

function updateLastUpdated(recordsCount) {
  const stamp = new Date().toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
  lastUpdated.textContent = `Updated ${stamp} • ${recordsCount} records`;
}

function applyCommonChartStyling(chart, sharedLegend, tooltip, gridColor, textColor) {
  chart.options.plugins.legend = sharedLegend;
  chart.options.plugins.tooltip = tooltip;

  if (chart.options.scales?.x) {
    chart.options.scales.x.ticks.color = textColor;
    chart.options.scales.x.grid.color = gridColor;
  }

  if (chart.options.scales?.y) {
    chart.options.scales.y.ticks.color = textColor;
    chart.options.scales.y.grid.color = gridColor;
  }
}

function upsertCharts(chartsData) {
  const { gridColor, textColor } = getChartOptions();
  const sharedLegend = {
    display: true,
    labels: {
      color: textColor,
      boxWidth: 12,
      usePointStyle: true,
      pointStyle: "circle"
    }
  };

  const tooltip = {
    enabled: true,
    backgroundColor: "rgba(8, 21, 22, 0.92)",
    borderColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    titleColor: "#ffffff",
    bodyColor: "#ffffff"
  };

  if (!state.charts.line) {
    state.charts.line = new Chart(document.getElementById("lineChart"), {
      type: "line",
      data: {
        labels: chartsData.line.labels,
        datasets: [{
          label: "Sales",
          data: chartsData.line.values,
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.2)",
          fill: true,
          tension: 0.35,
          pointRadius: 3
        }]
      },
      options: {
        maintainAspectRatio: false,
        animation: { duration: 420, easing: "easeOutQuart" },
        plugins: { legend: sharedLegend, tooltip },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor } }
        }
      }
    });
  } else {
    state.charts.line.data.labels = chartsData.line.labels;
    state.charts.line.data.datasets[0].data = chartsData.line.values;
    applyCommonChartStyling(state.charts.line, sharedLegend, tooltip, gridColor, textColor);
    state.charts.line.update();
  }

  if (!state.charts.bar) {
    state.charts.bar = new Chart(document.getElementById("barChart"), {
      type: "bar",
      data: {
        labels: chartsData.bar.labels,
        datasets: [{
          label: "Category Sales",
          data: chartsData.bar.values,
          backgroundColor: ["#2563eb", "#1d4ed8", "#f97316", "#7c3aed"],
          borderRadius: 8,
          maxBarThickness: 46
        }]
      },
      options: {
        maintainAspectRatio: false,
        animation: { duration: 420, easing: "easeOutQuart" },
        plugins: { legend: sharedLegend, tooltip },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor } }
        }
      }
    });
  } else {
    state.charts.bar.data.labels = chartsData.bar.labels;
    state.charts.bar.data.datasets[0].data = chartsData.bar.values;
    applyCommonChartStyling(state.charts.bar, sharedLegend, tooltip, gridColor, textColor);
    state.charts.bar.update();
  }

  if (!state.charts.pie) {
    state.charts.pie = new Chart(document.getElementById("pieChart"), {
      type: "pie",
      data: {
        labels: chartsData.pie.labels,
        datasets: [{
          label: "Users",
          data: chartsData.pie.values,
          backgroundColor: ["#2563eb", "#f97316", "#1d4ed8", "#7c3aed"],
          borderWidth: 2,
          borderColor: "#ffffff"
        }]
      },
      options: {
        maintainAspectRatio: false,
        animation: { duration: 420, easing: "easeOutQuart" },
        plugins: { legend: sharedLegend, tooltip }
      }
    });
  } else {
    state.charts.pie.data.labels = chartsData.pie.labels;
    state.charts.pie.data.datasets[0].data = chartsData.pie.values;
    applyCommonChartStyling(state.charts.pie, sharedLegend, tooltip, gridColor, textColor);
    state.charts.pie.update();
  }
}

async function renderDashboard() {
  const activeRequestId = ++state.requestId;
  showLoading();
  setPanelsUpdating(true);

  try {
    const response = await fetchDashboardData(state.filters);

    if (activeRequestId !== state.requestId) {
      return;
    }

    if (isDataEmpty(response)) {
      state.lastResponse = null;
      showEmpty();
      return;
    }

    state.lastResponse = response;
    updateSummaryCards(response.summary, response.summaryDelta);
    upsertCharts(response.charts);
    updateInsights(response.meta, response.summaryDelta);
    updateSnapshotTable(response.records);
    updateLastUpdated(response.meta.recordsCount);
    showContent();
  } catch (error) {
    if (activeRequestId !== state.requestId) {
      return;
    }
    console.error(error);
    showError();
  } finally {
    if (activeRequestId === state.requestId) {
      setPanelsUpdating(false);
    }
  }
}

function closeMobileSidebar() {
  appRoot.classList.remove("mobile-open");
}

function handleMobileSidebarToggle() {
  if (window.innerWidth <= 900) {
    appRoot.classList.toggle("mobile-open");
    return;
  }

  appRoot.classList.toggle("sidebar-collapsed");
  writePreferences();
}

async function applyRangePreset(presetValue) {
  state.filters.rangePreset = presetValue;

  if (presetValue === "3m") {
    applyMonthRangeByCount(3);
  } else if (presetValue === "6m") {
    applyMonthRangeByCount(6);
  } else if (presetValue === "all") {
    state.filters.startDate = DEFAULT_FILTERS.startDate;
    state.filters.endDate = DEFAULT_FILTERS.endDate;
  }

  syncFilterInputs();
  writePreferences();
  await renderDashboard();
}

function buildCSV(rows) {
  const headers = ["Month", "Users", "Revenue", "Sales", "GrowthPercent"];
  const lines = rows.map((record) => [
    record.month,
    record.users,
    record.revenue,
    record.sales,
    record.growth.toFixed(2)
  ].join(","));

  return `${headers.join(",")}\n${lines.join("\n")}`;
}

function exportCurrentViewCSV() {
  if (!state.lastResponse || !state.lastResponse.records.length) {
    showToast("Nothing to export for current filters.");
    return;
  }

  const csv = buildCSV(state.lastResponse.records);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `analytics-${state.filters.startDate}-to-${state.filters.endDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast("CSV exported successfully.");
}

async function resetFiltersToDefault() {
  state.filters = {
    ...DEFAULT_FILTERS,
    searchText: "",
    rangePreset: "all"
  };

  syncFilterInputs();
  writePreferences();
  await renderDashboard();
  showToast("Filters reset to default.");
}

function handleGlobalShortcuts(event) {
  const isEditable = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
  if (isEditable && event.key !== "/") {
    return;
  }

  if (event.key === "/") {
    event.preventDefault();
    searchInput.focus();
    searchInput.select();
    return;
  }

  if (event.key.toLowerCase() === "d") {
    event.preventDefault();
    themeToggle.click();
    return;
  }

  if (event.key.toLowerCase() === "e") {
    event.preventDefault();
    exportCurrentViewCSV();
    return;
  }

  if (event.key.toLowerCase() === "r") {
    event.preventDefault();
    resetFiltersToDefault();
  }
}

function bindEvents() {
  menuToggle.addEventListener("click", handleMobileSidebarToggle);
  sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  themeToggle.addEventListener("click", () => {
    const nextTheme = state.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    // Re-render chart colors to match current theme.
    if (!dashboardContent.classList.contains("hidden")) {
      upsertCharts({
        line: {
          labels: state.charts.line?.data.labels || [],
          values: state.charts.line?.data.datasets[0].data || []
        },
        bar: {
          labels: state.charts.bar?.data.labels || [],
          values: state.charts.bar?.data.datasets[0].data || []
        },
        pie: {
          labels: state.charts.pie?.data.labels || [],
          values: state.charts.pie?.data.datasets[0].data || []
        }
      });
    }
    writePreferences();
  });

  profileButton.addEventListener("click", () => {
    showToast("Profile menu coming soon.");
  });

  profileButton.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      profileButton.click();
    }
  });

  startDateInput.addEventListener("change", async (event) => {
    state.filters.startDate = event.target.value;
    state.filters.rangePreset = inferPresetFromDates();
    rangePreset.value = state.filters.rangePreset;
    writePreferences();
    await renderDashboard();
  });

  endDateInput.addEventListener("change", async (event) => {
    state.filters.endDate = event.target.value;
    state.filters.rangePreset = inferPresetFromDates();
    rangePreset.value = state.filters.rangePreset;
    writePreferences();
    await renderDashboard();
  });

  categoryFilter.addEventListener("change", async (event) => {
    state.filters.category = event.target.value;
    writePreferences();
    await renderDashboard();
  });

  rangePreset.addEventListener("change", async (event) => {
    await applyRangePreset(event.target.value);
  });

  searchInput.addEventListener("input", () => {
    if (state.currentView !== "dashboard") {
      showToast("Search only works on the Dashboard view.");
      searchInput.value = "";
      return;
    }

    if (state.searchTimer) {
      clearTimeout(state.searchTimer);
    }

    state.searchTimer = setTimeout(async () => {
      state.filters.searchText = searchInput.value.trim();
      writePreferences();
      await renderDashboard();
    }, 250);
  });

  retryButton.addEventListener("click", async () => {
    await renderDashboard();
  });

  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      switchView(button.dataset.view);
    });
  });

  generateReportBtn.addEventListener("click", () => {
    showToast("Monthly report generated.");
  });

  emailReportBtn.addEventListener("click", () => {
    showToast("Email summary scheduled for Monday 9:00 AM.");
  });

  forecastRange.addEventListener("input", updateForecastPreview);

  forecastApplyBtn.addEventListener("click", () => {
    updateForecastPreview();
    showToast("Projection applied to analytics preview.");
  });

  compactModeBtn.addEventListener("click", () => {
    state.compactMode = !state.compactMode;
    applyModePreferences();
    writePreferences();
    showToast(`Compact mode ${state.compactMode ? "enabled" : "disabled"}.`);
  });

  motionModeBtn.addEventListener("click", () => {
    state.reducedMotion = !state.reducedMotion;
    applyModePreferences();
    writePreferences();
    showToast(`Reduced motion ${state.reducedMotion ? "enabled" : "disabled"}.`);
  });

  exportButton.addEventListener("click", exportCurrentViewCSV);
  resetButton.addEventListener("click", async () => {
    await resetFiltersToDefault();
  });

  document.addEventListener("keydown", handleGlobalShortcuts);

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) {
      closeMobileSidebar();
      return;
    }
    appRoot.classList.remove("sidebar-collapsed");
  });
}

async function init() {
  readPreferences();
  state.filters.rangePreset = inferPresetFromDates();
  populateCategoryOptions();
  syncFilterInputs();
  setTheme(state.theme);
  applyModePreferences();
  hideAllViewPanels();
  bindEvents();

  if (state.currentView === "dashboard") {
    await renderDashboard();
  } else {
    setDashboardVisibility(false);
    switchView(state.currentView);
  }
}

init();
