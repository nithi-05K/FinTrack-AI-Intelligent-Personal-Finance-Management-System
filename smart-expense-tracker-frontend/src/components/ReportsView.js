import React, { useState, useEffect, useCallback } from "react";
import {
  FiFileText,
  FiDownload,
  FiCheck,
  FiPieChart,
  FiCalendar,
  FiRefreshCw,
  FiTarget,
  FiAlertTriangle,
} from "react-icons/fi";
import { analyticsApi } from "../services/api";
import {
  formatCurrency,
  exportMonthlyReportToCSV,
  exportMonthlyReportToPDF,
} from "../utils/formatters";

const getCurrentMonth = () => new Date().toISOString().slice(0, 7);

export default function ReportsView({ transactions = [] }) {
  const [month, setMonth] = useState(getCurrentMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = useCallback(async (targetMonth) => {
    try {
      setLoading(true);
      setError("");
      const res = await analyticsApi.getSummary(targetMonth);
      setData(res);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load monthly financial report."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport(month);
  }, [fetchReport, month, transactions]);

  const report = data?.report || {};
  const prev = data?.comparison?.previous || {};
  const deltas = data?.comparison?.deltas || {};
  const categories = data?.categoryBreakdown || [];
  const savings = data?.savingsSummary || {};
  const overallBudget = data?.budgetSummary?.overallBudget || {};

  return (
    <div className="space-y-6">
      {/* Header, Month Filter & Export Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FiFileText className="text-emerald-500" />
            <span>Monthly Financial Reports</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Inspect month-wise statements and export verified records as CSV or PDF
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 shadow-sm">
            <FiCalendar className="text-slate-400 text-xs" />
            <label
              htmlFor="reports-month"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Month
            </label>
            <input
              id="reports-month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => exportMonthlyReportToCSV(data)}
            disabled={loading || !data}
            className="px-3.5 py-2 text-xs font-bold text-white bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 rounded-xl flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <FiDownload className="text-sm" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => exportMonthlyReportToPDF(data)}
            disabled={loading || !data}
            className="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <FiFileText className="text-sm" />
            <span>Export PDF</span>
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

      {loading && !data ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 border border-slate-200 dark:border-slate-800 text-center">
          <FiRefreshCw className="text-2xl text-emerald-500 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Preparing {month} financial report...</p>
        </div>
      ) : (
        <>
          {/* Summary Statement Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <FiCheck className="text-emerald-500" />
                <span>Statement Overview — {month}</span>
              </h3>
              <span className="text-[11px] text-slate-400">
                Compared with {data?.previousMonth} • Savings contributions tracked separately
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
              <div className="pt-2 sm:pt-0">
                <span className="text-xs text-slate-400">Total Income</span>
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                  {formatCurrency(report.totalIncome || 0)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Prev: {formatCurrency(prev.income || 0)}
                </p>
              </div>

              <div className="pt-2 sm:pt-0">
                <span className="text-xs text-slate-400">Total Expenses</span>
                <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
                  {formatCurrency(report.totalExpenses || 0)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Prev: {formatCurrency(prev.expenses || 0)}
                  {deltas.expenseChangePercent !== null &&
                  deltas.expenseChangePercent !== undefined
                    ? ` (${deltas.expenseChangePercent > 0 ? "+" : ""}${
                        deltas.expenseChangePercent
                      }%)`
                    : ""}
                </p>
              </div>

              <div className="pt-2 sm:pt-0">
                <span className="text-xs text-slate-400">Net Cash Flow</span>
                <p
                  className={`text-2xl font-extrabold mt-1 ${
                    (report.netCashFlow || 0) >= 0
                      ? "text-indigo-600 dark:text-indigo-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {formatCurrency(report.netCashFlow || 0)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Savings rate: {report.savingsRate ?? 0}%
                </p>
              </div>

              <div className="pt-2 sm:pt-0">
                <span className="text-xs text-slate-400">Savings Contributions</span>
                <p className="text-2xl font-extrabold text-teal-600 dark:text-teal-400 mt-1">
                  {formatCurrency(report.savingsContributions || 0)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {overallBudget.configured
                    ? `Budget: ${overallBudget.utilizationPercent}% of ${formatCurrency(
                        overallBudget.monthlyLimit
                      )}`
                    : "No overall budget set"}
                </p>
              </div>
            </div>
          </div>

          {/* Category Breakdown Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <FiPieChart className="text-emerald-500" />
                <span>Category Statement ({month})</span>
              </h3>
              <span className="text-xs text-slate-400">
                {categories.length} Active {categories.length === 1 ? "Category" : "Categories"}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-center">Entries</th>
                    <th className="py-3 px-4 text-right">Income</th>
                    <th className="py-3 px-4 text-right">Expenses</th>
                    <th className="py-3 px-4 text-right">Net Impact</th>
                    <th className="py-3 px-4 text-right">Expense Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {categories.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-xs text-slate-400">
                        No transactions recorded for {month}.
                      </td>
                    </tr>
                  ) : (
                    categories.map((stats) => (
                      <tr
                        key={stats.category}
                        className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          {stats.category}
                        </td>
                        <td className="py-3 px-4 text-center text-slate-500">
                          {stats.count}
                        </td>
                        <td className="py-3 px-4 text-right text-emerald-600 dark:text-emerald-400 font-medium">
                          {stats.income > 0 ? formatCurrency(stats.income) : "—"}
                        </td>
                        <td className="py-3 px-4 text-right text-rose-600 dark:text-rose-400 font-medium">
                          {stats.expenses > 0 ? formatCurrency(stats.expenses) : "—"}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-bold ${
                            stats.netImpact >= 0 ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {formatCurrency(stats.netImpact)}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-500 dark:text-slate-300 font-medium">
                          {stats.expenses > 0 ? `${stats.expenseSharePercent}%` : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Savings Goals Summary Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <FiTarget className="text-teal-500" />
                <span>Savings Goals Report</span>
              </h3>
              <span className="text-xs text-slate-400">
                {savings.activeGoalsCount || 0} Active • {savings.completedGoalsCount || 0} Completed
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3 px-4">Goal</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Target</th>
                    <th className="py-3 px-4 text-right">Saved</th>
                    <th className="py-3 px-4 text-right">Progress</th>
                    <th className="py-3 px-4 text-right">{month} Contributions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {!(savings.goals || []).length ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-xs text-slate-400">
                        No savings goals recorded yet.
                      </td>
                    </tr>
                  ) : (
                    savings.goals.map((g) => (
                      <tr
                        key={g._id || g.goalName}
                        className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          {g.goalName}
                        </td>
                        <td className="py-3 px-4 capitalize text-slate-500">{g.status}</td>
                        <td className="py-3 px-4 text-right text-slate-600 dark:text-slate-300">
                          {formatCurrency(g.targetAmount)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(g.currentAmount)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-slate-700 dark:text-slate-200">
                          {g.completionPercent}%
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-teal-600 dark:text-teal-400">
                          {formatCurrency(g.selectedMonthContributionsAmount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
