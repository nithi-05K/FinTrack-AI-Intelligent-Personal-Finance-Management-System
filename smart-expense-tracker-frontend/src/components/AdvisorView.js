import React, { useState, useEffect } from "react";
import {
  FiX,
  FiRefreshCw,
  FiTrendingUp,
  FiTrendingDown,
  FiPieChart,
  FiTarget,
  FiCheckCircle,
  FiAlertCircle,
  FiAlertTriangle,
  FiShield,
  FiCalendar,
  FiCpu,
} from "react-icons/fi";
import { FaRobot } from "react-icons/fa";
import { advisorApi } from "../services/api";
import { formatCurrency } from "../utils/formatters";

const getCurrentMonth = () => new Date().toISOString().slice(0, 7);

export default function AdvisorView({ isOpen = false, onClose }) {
  const [month, setMonth] = useState(getCurrentMonth());
  const [analysisByMonth, setAnalysisByMonth] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Close panel on Escape key
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const analysis = analysisByMonth[month] || null;
  const snapshot = analysis?.financialSnapshot;
  const incomeExp = snapshot?.incomeAndExpenses;
  const budgetSummary = snapshot?.budgetAnalysis?.overallBudget;
  const savingsSummary = snapshot?.savingsAnalysis;

  const handleAnalyze = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await advisorApi.analyze({ month });
      setAnalysisByMonth((prev) => ({
        ...prev,
        [month]: data,
      }));
    } catch (err) {
      const apiData = err.response?.data;
      setError({
        code: apiData?.code || "ADVISOR_ERROR",
        message:
          apiData?.message ||
          err.message ||
          "Unable to generate financial advice right now.",
      });
    } finally {
      setLoading(false);
    }
  };

  const isConfigError =
    error?.code === "GEMINI_API_KEY_MISSING" || error?.code === "GEMINI_API_KEY_INVALID";
  const isTemporaryNotice =
    isConfigError ||
    error?.code === "AI_RATE_LIMIT" ||
    error?.code === "ADVISOR_COOLDOWN" ||
    error?.code === "ADVISOR_IN_PROGRESS" ||
    error?.code === "AI_SERVICE_UNAVAILABLE";

  const isOverspending =
    budgetSummary?.status === "exceeded" ||
    (incomeExp && incomeExp.netCashFlow < 0);
  const isWarning = !isOverspending && budgetSummary?.status === "warning";

  const concernBadge = isOverspending
    ? "Overspending Alert"
    : isWarning
    ? "Budget Watch"
    : "Top Financial Focus";

  const savingsProgressPct = Math.min(
    100,
    Math.max(0, Math.round(savingsSummary?.overallCompletionPercent ?? 0))
  );

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px] pointer-events-auto transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-out Panel from the left side of main area */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your Personal Spending Advisor"
        className="fixed top-0 bottom-0 left-0 lg:left-64 w-full max-w-md sm:max-w-lg bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl pointer-events-auto flex flex-col animate-in slide-in-from-left duration-200"
      >
        {/* Panel Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center shadow-md shadow-emerald-500/20 flex-shrink-0">
              <FaRobot className="text-base" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                Your Personal Spending Advisor
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                AI dashboard powered by your MongoDB records
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Spending Advisor"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Advisor Controls */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 flex-1 min-w-[150px]">
              <FiCalendar className="text-slate-400 text-xs flex-shrink-0" />
              <label
                htmlFor="advisor-panel-month"
                className="text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Month
              </label>
              <input
                id="advisor-panel-month"
                type="month"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setError(null);
                }}
                disabled={loading}
                className="bg-transparent text-xs font-semibold text-slate-900 dark:text-white focus:outline-none w-full"
              />
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading || !month}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all disabled:opacity-50 flex-shrink-0"
            >
              <FiRefreshCw className={loading ? "animate-spin" : ""} />
              <span>
                {loading
                  ? "Analyzing..."
                  : analysis
                  ? "Refresh Analysis"
                  : "Generate Financial Advice"}
              </span>
            </button>
          </div>

          {analysis?.generatedAt && (
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Period: {analysis.month}</span>
              <span>Updated {new Date(analysis.generatedAt).toLocaleString()}</span>
            </div>
          )}
        </div>

        {/* Scrollable Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Error State */}
          {error && (
            <div
              className={`rounded-2xl p-3.5 border flex items-start gap-2.5 text-xs ${
                isTemporaryNotice
                  ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200"
                  : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-800 dark:text-rose-200"
              }`}
            >
              {isTemporaryNotice ? (
                <FiAlertTriangle className="text-base flex-shrink-0 mt-0.5" />
              ) : (
                <FiAlertCircle className="text-base flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">{error.message}</p>
                {isConfigError && (
                  <p className="text-[11px] opacity-90 mt-1">
                    Set <code className="font-mono">GEMINI_API_KEY</code> in backend{" "}
                    <code className="font-mono">.env</code> and restart the backend server.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="rounded-2xl p-6 border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-center">
              <FiRefreshCw className="text-xl text-emerald-500 animate-spin mx-auto mb-2.5" />
              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                Analyzing {month} financial records...
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Evaluating cash flow, budgets, and savings progress.
              </p>
            </div>
          )}

          {/* Initial Empty Prompt State */}
          {!analysis && !loading && !error && (
            <div className="rounded-2xl p-6 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-center">
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-emerald-500/20 to-teal-400/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 border border-emerald-500/25">
                <FaRobot className="text-lg" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Ready for {month}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                Click <strong>Generate Financial Advice</strong> to view your top financial concern, budget &amp; savings snapshot, and one tailored AI recommendation.
              </p>
            </div>
          )}

          {/* Modern AI Dashboard Layout */}
          {analysis && !loading && (
            <div className="space-y-4">
              {/* 1. Highlighted Top Concern Insight Card */}
              <div
                className={`rounded-2xl p-4 border shadow-sm ${
                  isOverspending
                    ? "bg-gradient-to-br from-rose-50 via-white to-rose-50/60 dark:from-rose-950/40 dark:via-slate-900 dark:to-rose-950/20 border-rose-200 dark:border-rose-900/60"
                    : isWarning
                    ? "bg-gradient-to-br from-amber-50 via-white to-amber-50/60 dark:from-amber-950/40 dark:via-slate-900 dark:to-amber-950/20 border-amber-200 dark:border-amber-900/60"
                    : "bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 dark:from-emerald-950/35 dark:via-slate-900 dark:to-teal-950/20 border-emerald-200 dark:border-emerald-900/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isOverspending
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : isWarning
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {isOverspending || isWarning ? (
                      <FiAlertTriangle className="text-xs" />
                    ) : (
                      <FiTrendingUp className="text-xs" />
                    )}
                    {concernBadge}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    {analysis.month}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                  {analysis.spendingAlert}
                </p>
              </div>

              {/* 2. Existing Financial Summary Cards */}
              {snapshot && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Monthly Income</span>
                      <FiTrendingUp className="text-emerald-500" />
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(incomeExp?.totalMonthlyIncome || 0)}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Monthly Expenses</span>
                      <FiTrendingDown className="text-rose-500" />
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-rose-600 dark:text-rose-400">
                      {formatCurrency(incomeExp?.totalMonthlyExpenses || 0)}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Net Cash Flow</span>
                      <FiCpu className="text-teal-500" />
                    </div>
                    <div
                      className={`text-sm sm:text-base font-extrabold ${
                        (incomeExp?.netCashFlow || 0) >= 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {formatCurrency(incomeExp?.netCashFlow || 0)}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Overall Budget</span>
                      <FiPieChart className="text-indigo-500" />
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                      {budgetSummary?.configured
                        ? `${budgetSummary.utilizationPercent}% used`
                        : "Not Set"}
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Two Compact Cards: Budget Remaining & Savings Goal Progress */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Budget Remaining Card */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Budget Remaining
                    </span>
                    <FiPieChart className="text-indigo-500 text-sm" />
                  </div>
                  <div
                    className={`text-base font-extrabold ${
                      budgetSummary?.overBudgetBy > 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {!budgetSummary?.configured
                      ? "No Limit Set"
                      : budgetSummary.overBudgetBy > 0
                      ? `Over by ${formatCurrency(budgetSummary.overBudgetBy)}`
                      : formatCurrency(budgetSummary.remainingBudget)}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                    {analysis.budgetStatus}
                  </p>
                </div>

                {/* Savings Goal Progress Card */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Savings Goal Progress
                    </span>
                    <FiTarget className="text-emerald-500 text-sm" />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {savingsSummary?.overallCompletionPercent ?? 0}% funded
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {savingsSummary?.activeGoalsCount || 0} active
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                      style={{ width: `${savingsProgressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 truncate">
                    {formatCurrency(savingsSummary?.totalSavedAmount || 0)} of{" "}
                    {formatCurrency(savingsSummary?.totalTargetAmount || 0)} saved
                  </p>
                </div>
              </div>

              {/* 4. One AI Recommendation Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent dark:from-emerald-500/15 dark:via-teal-500/10 dark:to-slate-900 border border-emerald-500/25 shadow-sm flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <FiCheckCircle className="text-sm" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                    AI Recommendation
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1 leading-snug">
                    {analysis.personalizedTip}
                  </p>
                </div>
              </div>

              {/* Disclaimer Footer */}
              {analysis.disclaimer && (
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
                  <FiShield className="text-emerald-500 text-sm flex-shrink-0 mt-0.5" />
                  <span>{analysis.disclaimer}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
