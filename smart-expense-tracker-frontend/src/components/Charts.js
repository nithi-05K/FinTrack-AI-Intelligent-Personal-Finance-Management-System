import React, { useState } from "react";
import { formatCurrency } from "../utils/formatters";
import { CATEGORY_COLORS } from "../constants/categories";
import { FiPieChart, FiBarChart2, FiCreditCard } from "react-icons/fi";

export default function Charts({ transactions = [] }) {
  const [hoveredCategory, setHoveredCategory] = useState(null);

  const expensesOnly = transactions.filter((t) => t.type === "expense");
  const incomeOnly = transactions.filter((t) => t.type === "income");

  const totalExpense = expensesOnly.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );
  const totalIncome = incomeOnly.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );

  // Group expenses by category
  const categoryTotals = expensesOnly.reduce((acc, t) => {
    const cat = t.category || "Uncategorized";
    acc[cat] = (acc[cat] || 0) + (Number(t.amount) || 0);
    return acc;
  }, {});

  const categoryList = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
      color: CATEGORY_COLORS[category] || "#94A3B8",
    }))
    .sort((a, b) => b.amount - a.amount);

  // Group transactions by payment method
  const paymentTotals = transactions.reduce((acc, t) => {
    const method = t.paymentMethod || "Other";
    acc[method] = (acc[method] || 0) + (Number(t.amount) || 0);
    return acc;
  }, {});

  const paymentList = Object.entries(paymentTotals)
    .map(([method, amount]) => ({
      method,
      amount,
    }))
    .sort((a, b) => b.amount - a.amount);

  // SVG Donut calculation
  let cumulativePercent = 0;
  const donutSlices = categoryList.map((item) => {
    const startAngle = cumulativePercent * 3.6; // 360 deg
    cumulativePercent += item.percentage;
    const endAngle = cumulativePercent * 3.6;

    // Convert polar to cartesian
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
        ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius}`
        : `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;

    return {
      ...item,
      pathData,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Category Breakdown Donut Card */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FiPieChart className="text-emerald-500" />
              <span>Expense by Category</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Breakdown of spending across all expense categories
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
            {categoryList.length} {categoryList.length === 1 ? "Category" : "Categories"}
          </span>
        </div>

        {categoryList.length === 0 ? (
          <div className="h-56 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <FiPieChart className="text-4xl text-slate-300 dark:text-slate-700 mb-2 stroke-1" />
            <p className="text-sm font-medium">No expense records yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Add your first expense transaction to view category insights.
            </p>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row items-center gap-8 py-2">
            {/* Interactive SVG Donut */}
            <div className="relative flex-shrink-0 flex items-center justify-center">
              <svg width="160" height="160" viewBox="0 0 160 160" className="transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="20"
                  className="text-slate-100 dark:text-slate-800"
                />
                {donutSlices.map((slice, i) => (
                  <path
                    key={i}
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
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Total
                </span>
                <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {formatCurrency(totalExpense)}
                </span>
              </div>
            </div>

            {/* Category Progress List */}
            <div className="flex-1 w-full space-y-3">
              {categoryList.slice(0, 5).map((item) => (
                <div
                  key={item.category}
                  onMouseEnter={() => setHoveredCategory(item.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className={`p-2 rounded-xl transition-all ${
                    hoveredCategory === item.category
                      ? "bg-slate-50 dark:bg-slate-800/80 scale-[1.01]"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: item.color }}
                      ></span>
                      {item.category}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      {formatCurrency(item.amount)} ({item.percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: item.color,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cashflow & Payment Method Summary Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
            <FiBarChart2 className="text-emerald-500" />
            <span>Cashflow Comparison</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Income vs Expense ratio
          </p>

          {/* Bar comparison */}
          <div className="space-y-4 mb-6">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Income Inflow
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {formatCurrency(totalIncome)}
                </span>
              </div>
              <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      totalIncome + totalExpense > 0
                        ? (totalIncome / (totalIncome + totalExpense)) * 100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-rose-600 dark:text-rose-400">
                  Expense Outflow
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {formatCurrency(totalExpense)}
                </span>
              </div>
              <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      totalIncome + totalExpense > 0
                        ? (totalExpense / (totalIncome + totalExpense)) * 100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Methods Breakdown */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
            <FiCreditCard className="text-slate-400" />
            <span>Payment Methods</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {paymentList.length > 0 ? (
              paymentList.map((p) => (
                <span
                  key={p.method}
                  className="px-2.5 py-1 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700/60"
                >
                  {p.method}: <span className="font-bold">{formatCurrency(p.amount)}</span>
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">No payment methods recorded</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

