import React from "react";
import {
  FiArrowUpRight,
  FiArrowDownLeft,
  FiDollarSign,
  FiPieChart,
} from "react-icons/fi";
import { formatCurrency } from "../utils/formatters";

export default function SummaryCards({ transactions = [] }) {
  // Calculations based strictly on real transaction data
  const incomeTransactions = transactions.filter((t) => t.type === "income");
  const expenseTransactions = transactions.filter((t) => t.type === "expense");

  const totalIncome = incomeTransactions.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );

  const totalExpenses = expenseTransactions.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );

  const totalBalance = totalIncome - totalExpenses;

  const savingsRate =
    totalIncome > 0
      ? Math.max(0, ((totalBalance / totalIncome) * 100)).toFixed(1)
      : "0.0";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {/* Total Balance Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-28 h-28 bg-indigo-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:scale-110 transition-transform"></div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Total Balance
          </span>
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-800/40">
            <FiDollarSign className="text-lg" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {formatCurrency(totalBalance)}
          </h2>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span
            className={`font-semibold px-2 py-0.5 rounded-full text-[11px] ${
              totalBalance >= 0
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
                : "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40"
            }`}
          >
            {totalBalance >= 0 ? "Positive Cashflow" : "Budget Deficit"}
          </span>
        </div>
      </div>

      {/* Total Income Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:scale-110 transition-transform"></div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Total Income
          </span>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-800/40">
            <FiArrowUpRight className="text-lg" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">
            {formatCurrency(totalIncome)}
          </h2>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="text-slate-600 dark:text-slate-300 font-medium">
            {incomeTransactions.length}
          </span>
          <span>income {incomeTransactions.length === 1 ? "stream" : "streams"}</span>
        </div>
      </div>

      {/* Total Expenses Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-28 h-28 bg-rose-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:scale-110 transition-transform"></div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Total Expenses
          </span>
          <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-100 dark:border-rose-800/40">
            <FiArrowDownLeft className="text-lg" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 tracking-tight">
            {formatCurrency(totalExpenses)}
          </h2>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="text-slate-600 dark:text-slate-300 font-medium">
            {expenseTransactions.length}
          </span>
          <span>expense {expenseTransactions.length === 1 ? "record" : "records"}</span>
        </div>
      </div>

      {/* Savings / Savings Rate Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-28 h-28 bg-teal-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:scale-110 transition-transform"></div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Net Savings
          </span>
          <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center border border-teal-100 dark:border-teal-800/40">
            <FiPieChart className="text-lg" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl font-extrabold text-teal-600 dark:text-teal-400 tracking-tight">
            {formatCurrency(Math.max(0, totalBalance))}
          </h2>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, parseFloat(savingsRate)))}%` }}
            ></div>
          </div>
          <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
            {savingsRate}%
          </span>
        </div>
      </div>
    </div>
  );
}

