import React, { useState, useEffect, useCallback } from "react";
import {
  FiBarChart2,
  FiTrendingUp,
  FiTrendingDown,
  FiPieChart,
  FiTarget,
  FiCalendar,
  FiRefreshCw,
  FiAlertTriangle,
  FiActivity,
} from "react-icons/fi";
import { analyticsApi } from "../services/api";
import { formatCurrency } from "../utils/formatters";
import { CATEGORY_COLORS } from "../constants/categories";

const getCurrentMonth = () => new Date().toISOString().slice(0, 7);

export default function AnalyticsView({ transactions = [] }) {
  const [month, setMonth] = useState(getCurrentMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);

  const fetchAnalytics = useCallback(async (targetMonth) => {
    try {
      setLoading(true);
      setError("");
      const res = await analyticsApi.getSummary(targetMonth);
      setData(res);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load monthly analytics from backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics(month);
  }, [fetchAnalytics, month, transactions]);

  const report = data?.report || {};
  const comparison = data?.comparison || {};
  const deltas = comparison?.deltas || {};
  const prev = comparison?.previous || {};
  const trends = data?.monthlyTrends || [];
  const expenseBreakdown = data?.expenseBreakdown || [];

  // SVG Expense Trend Line Chart coordinates
  const maxTrendExpense = Math.max(
    1,
    ...trends.map((t) => Number(t.expenses) || 0)
  );
  const svgW = 520;
  const svgH = 190;
  const padX = 32;
  const padTop = 20;
  const padBottom = 28;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padTop - padBottom;

  const trendPoints = trends.map((t, idx) => {
    const x =
      trends.length > 1
        ? padX + (idx / (trends.length - 1)) * plotW
        : padX + plotW / 2;
    const y =
      padTop + plotH - ((Number(t.expenses) || 0) / maxTrendExpense) * plotH;
    return { ...t, x, y };
  });

  const linePath =
    trendPoints.length > 0
      ? trendPoints
          .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(" ")
      : "";

  const areaPath =
    trendPoints.length > 0
      ? `${linePath} L ${trendPoints[trendPoints.length - 1].x.toFixed(1)} ${(
          padTop + plotH
        ).toFixed(1)} L ${trendPoints[0].x.toFixed(1)} ${(padTop + plotH).toFixed(
          1
        )} Z`
      : "";

  // Grouped Income vs Expense scale
  const maxIncomeExpense = Math.max(
    1,
    ...trends.map((t) => Math.max(Number(t.income) || 0, Number(t.expenses) || 0))
  );

  // Selected-month Category Donut calculations
  let cumulativePercent = 0;
  const donutSlices = expenseBreakdown.map((item) => {
    const startAngle = cumulativePercent * 3.6;
    cumulativePercent += item.percentage;
    const endAngle = cumulativePercent * 3.6;

    const startRad = ((startAngle - 90) * Math.PI) / 180.0;
    const endRad = ((endAngle - 90) * Math.PI) / 180.0;
    const radius = 64;
    const cx = 80;
    const cy = 80;

    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);

    const largeArc = item.percentage > 50 ? 1 : 0;
    const pathData =
      item.percentage >= 99.9
        ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${
            cy - radius
          }`
        : `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;

    return {
      ...item,
      color: CATEGORY_COLORS[item.category] || "#94A3B8",
      pathData,
    };
  });

  const renderDeltaBadge = (pct, positiveIsGood = true) => {
    if (pct === null || pct === undefined) {
      return (
        <span className="text-[11px] font-medium text-slate-400">
          No prior month baseline
        </span>
      );
    }
    const isUp = pct > 0;
    const isGood = positiveIsGood ? pct >= 0 : pct <= 0;
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
          isGood
            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
            : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
        }`}
      >
        {isUp ? "+" : ""}
        {pct}% vs {data?.previousMonth}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Month Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FiBarChart2 className="text-emerald-500" />
            <span>Financial Analytics &amp; Trends</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Month-wise trends, category breakdowns, and month-over-month comparisons from MongoDB
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 shadow-sm">
            <FiCalendar className="text-slate-400 text-xs" />
            <label
              htmlFor="analytics-month"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Month
            </label>
            <input
              id="analytics-month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchAnalytics(month)}
            disabled={loading}
            className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <FiRefreshCw className={loading ? "animate-spin text-emerald-500" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2.5">
          <FiAlertTriangle className="text-base flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading && !data ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 border border-slate-200 dark:border-slate-800 text-center">
          <FiRefreshCw className="text-2xl text-emerald-500 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Calculating monthly analytics...</p>
        </div>
      ) : (
        <>
          {/* Current Month vs Previous Month Comparison Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Monthly Income ({month})</span>
                <FiTrendingUp className="text-emerald-500" />
              </div>
              <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(report.totalIncome || 0)}
              </div>
              <div className="mt-2 flex flex-col gap-1">
                {renderDeltaBadge(deltas.incomeChangePercent, true)}
                <span className="text-[11px] text-slate-400">
                  Prev ({data?.previousMonth}): {formatCurrency(prev.income || 0)}
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Monthly Expenses ({month})</span>
                <FiTrendingDown className="text-rose-500" />
              </div>
              <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400">
                {formatCurrency(report.totalExpenses || 0)}
              </div>
              <div className="mt-2 flex flex-col gap-1">
                {renderDeltaBadge(deltas.expenseChangePercent, false)}
                <span className="text-[11px] text-slate-400">
                  Prev ({data?.previousMonth}): {formatCurrency(prev.expenses || 0)}
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Net Cash Flow ({month})</span>
                <FiActivity className="text-indigo-500" />
              </div>
              <div
                className={`text-xl font-extrabold ${
                  (report.netCashFlow || 0) >= 0
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {formatCurrency(report.netCashFlow || 0)}
              </div>
              <div className="mt-2 flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Change:{" "}
                  {(deltas.netCashFlowChange || 0) >= 0 ? "+" : ""}
                  {formatCurrency(deltas.netCashFlowChange || 0)}
                </span>
                <span className="text-[11px] text-slate-400">
                  Prev ({data?.previousMonth}): {formatCurrency(prev.netCashFlow || 0)}
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Savings Contributions ({month})</span>
                <FiTarget className="text-teal-500" />
              </div>
              <div className="text-xl font-extrabold text-teal-600 dark:text-teal-400">
                {formatCurrency(report.savingsContributions || 0)}
              </div>
              <div className="mt-2 flex flex-col gap-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Tracked separately from expenses
                </span>
                <span className="text-[11px] text-slate-400">
                  Prev ({data?.previousMonth}):{" "}
                  {formatCurrency(prev.savingsContributions || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Charts Row: Monthly Expense Trend + Income vs Expense Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Monthly Expense Trend Chart (6 months) */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-base">
                    <FiTrendingDown className="text-rose-500" />
                    <span>6-Month Expense Trend</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Monthly spending trajectory ending {month}
                  </p>
                </div>
                {hoveredTrendIdx !== null && trends[hoveredTrendIdx] && (
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-bold">
                    {trends[hoveredTrendIdx].label}:{" "}
                    {formatCurrency(trends[hoveredTrendIdx].expenses)}
                  </span>
                )}
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-48 overflow-visible"
                  role="img"
                  aria-label="6-Month Expense Trend Chart"
                >
                  <defs>
                    <linearGradient id="expenseTrendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {/* Baseline grid lines */}
                  {[0, 0.5, 1].map((ratio) => {
                    const y = padTop + plotH * (1 - ratio);
                    return (
                      <line
                        key={ratio}
                        x1={padX}
                        x2={svgW - padX}
                        y1={y}
                        y2={y}
                        stroke="currentColor"
                        strokeDasharray="3 3"
                        className="text-slate-200 dark:text-slate-800"
                      />
                    );
                  })}

                  {areaPath && <path d={areaPath} fill="url(#expenseTrendGrad)" />}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {trendPoints.map((pt, idx) => (
                    <g
                      key={pt.month}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredTrendIdx(idx)}
                      onMouseLeave={() => setHoveredTrendIdx(null)}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredTrendIdx === idx ? 6 : 4}
                        fill={pt.month === month ? "#E11D48" : "#F43F5E"}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={svgH - 6}
                        textAnchor="middle"
                        className="fill-slate-400 text-[10px] font-medium"
                      >
                        {pt.label.split(" ")[0]}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* 2. Income vs Expense Comparison Chart (6 months) */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-base">
                    <FiBarChart2 className="text-emerald-500" />
                    <span>Income vs Expense Comparison</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Monthly inflow vs outflow across the last 6 months
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                    Income
                  </span>
                  <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400">
                    <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
                    Expense
                  </span>
                </div>
              </div>

              <div className="h-44 flex items-end justify-between gap-2 pt-4 pb-1 px-1">
                {trends.map((item, idx) => {
                  const incHeight = Math.max(
                    item.income > 0 ? 6 : 0,
                    Math.round((item.income / maxIncomeExpense) * 100)
                  );
                  const expHeight = Math.max(
                    item.expenses > 0 ? 6 : 0,
                    Math.round((item.expenses / maxIncomeExpense) * 100)
                  );
                  const isSelected = item.month === month;
                  return (
                    <div
                      key={item.month}
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                      className={`flex-1 flex flex-col items-center gap-2 h-full justify-end rounded-xl p-1 transition-colors ${
                        isSelected
                          ? "bg-slate-100/80 dark:bg-slate-800/70"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <div className="w-full flex-1 flex items-end justify-center gap-1.5 px-1">
                        <div
                          className="w-3 sm:w-4 bg-emerald-500 rounded-t-md transition-all duration-500"
                          style={{ height: `${incHeight}%` }}
                          title={`Income: ${formatCurrency(item.income)}`}
                        />
                        <div
                          className="w-3 sm:w-4 bg-rose-500 rounded-t-md transition-all duration-500"
                          style={{ height: `${expHeight}%` }}
                          title={`Expenses: ${formatCurrency(item.expenses)}`}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-semibold ${
                          isSelected
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-400"
                        }`}
                      >
                        {item.label.split(" ")[0]}
                      </span>
                    </div>
                  );
                })}
              </div>

              {hoveredBarIdx !== null && trends[hoveredBarIdx] ? (
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">{trends[hoveredBarIdx].label}</span>
                  <span>
                    In: <strong className="text-emerald-600">{formatCurrency(trends[hoveredBarIdx].income)}</strong> •
                    Out: <strong className="text-rose-600">{formatCurrency(trends[hoveredBarIdx].expenses)}</strong>
                  </span>
                </div>
              ) : (
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 text-center">
                  Hover a month bar to inspect exact monthly totals
                </div>
              )}
            </div>
          </div>

          {/* Category-Wise Expense Breakdown (Selected Month) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-base">
                  <FiPieChart className="text-emerald-500" />
                  <span>Category-Wise Expense Breakdown ({month})</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Expense distribution across categories for the selected month
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                {expenseBreakdown.length}{" "}
                {expenseBreakdown.length === 1 ? "Category" : "Categories"}
              </span>
            </div>

            {expenseBreakdown.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <FiPieChart className="text-3xl mx-auto mb-2 opacity-60" />
                <p className="text-sm font-medium">No expenses recorded for {month}</p>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="relative flex-shrink-0 flex items-center justify-center">
                  <svg
                    width="160"
                    height="160"
                    viewBox="0 0 160 160"
                    className="transform -rotate-90"
                  >
                    <circle
                      cx="80"
                      cy="80"
                      r="64"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="20"
                      className="text-slate-100 dark:text-slate-800"
                    />
                    {donutSlices.map((slice) => (
                      <path
                        key={slice.category}
                        d={slice.pathData}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth={hoveredCategory === slice.category ? 24 : 20}
                        strokeLinecap="round"
                        className="transition-all duration-200 cursor-pointer"
                        onMouseEnter={() => setHoveredCategory(slice.category)}
                        onMouseLeave={() => setHoveredCategory(null)}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Total
                    </span>
                    <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                      {formatCurrency(report.totalExpenses || 0)}
                    </span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2.5">
                  {expenseBreakdown.map((item) => {
                    const color = CATEGORY_COLORS[item.category] || "#94A3B8";
                    return (
                      <div
                        key={item.category}
                        onMouseEnter={() => setHoveredCategory(item.category)}
                        onMouseLeave={() => setHoveredCategory(null)}
                        className={`p-2 rounded-xl transition-all ${
                          hoveredCategory === item.category
                            ? "bg-slate-50 dark:bg-slate-800/80"
                            : ""
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full inline-block"
                              style={{ backgroundColor: color }}
                            />
                            {item.category}
                            <span className="text-[11px] font-normal text-slate-400">
                              ({item.count} {item.count === 1 ? "entry" : "entries"})
                            </span>
                          </span>
                          <span className="text-slate-600 dark:text-slate-300 font-semibold">
                            {formatCurrency(item.amount)} ({item.percentage}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(100, item.percentage)}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
