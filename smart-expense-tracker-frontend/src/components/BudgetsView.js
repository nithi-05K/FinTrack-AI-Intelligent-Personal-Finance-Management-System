import React, { useEffect, useState, useCallback } from "react";
import { FiPlus, FiEdit2, FiAlertCircle, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";
import { formatCurrency } from "../utils/formatters";
import OverallBudgetCard from "./OverallBudgetCard";
import BudgetModal from "./BudgetModal";
import { CATEGORY_COLORS } from "../constants/categories";
import { budgetApi } from "../services/api";

export default function BudgetsView({ transactions = [] }) {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);

  const fetchBudgets = useCallback(async () => {
    try {
      const data = await budgetApi.getAll();
      setBudgets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load budgets", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets, transactions]);

  const openCreate = () => {
    setSelectedBudget(null);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setSelectedBudget(b);
    setModalOpen(true);
  };

  if (loading) return <p className="text-sm text-slate-500">Loading budgets…</p>;

  // Separate overall and category budgets
  const overallBudgets = budgets.filter((b) => b.budgetType === "overall");
  const categoryBudgets = budgets.filter((b) => b.budgetType !== "overall");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FiPlus className="text-emerald-500" /> Budgets
        </h2>
        <button
          onClick={openCreate}
          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-1 text-sm font-medium"
        >
          <FiPlus /> Add Budget
        </button>
      </div>

      {/* Overall Budgets */}
      {overallBudgets.length ? (
        overallBudgets.map((b) => (
          <OverallBudgetCard key={b._id} budget={b} onEdit={() => openEdit(b)} />
        ))
      ) : (
        <p className="text-sm text-slate-500">No overall budget set yet. Create one.</p>
      )}

      {/* Category Budgets */}
      {categoryBudgets.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryBudgets.map((b) => {
            const cat = b.category;
            const spent = Number(b.totalSpent) || 0;
            const limit = Number(b.monthlyLimit) || 0;
            const rawUtilization =
              b.utilization !== undefined
                ? Number(b.utilization)
                : limit > 0
                ? (spent / limit) * 100
                : 0;
            const displayPercentage = Math.round(rawUtilization);
            const barWidth = Math.min(100, displayPercentage);
            const isOver = spent > limit;
            const isWarning = !isOver && rawUtilization >= 80;
            const color = CATEGORY_COLORS[cat] || "#94A3B8";

            const badgeClasses = isOver
              ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200"
              : isWarning
              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200"
              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200";

            const barColor = isOver
              ? "bg-rose-500"
              : isWarning
              ? "bg-amber-500"
              : "bg-emerald-500";

            return (
              <div
                key={b._id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: color }}
                      />
                      {cat}
                    </span>
                    <span className="text-[11px] text-slate-400 ml-4">{b.month}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${badgeClasses}`}
                    >
                      {isOver ? (
                        <FiAlertCircle />
                      ) : isWarning ? (
                        <FiAlertTriangle />
                      ) : (
                        <FiCheckCircle />
                      )}{" "}
                      {displayPercentage}%
                    </span>
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      aria-label={`Edit ${cat} budget for ${b.month}`}
                      className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <FiEdit2 />
                    </button>
                  </div>
                </div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {formatCurrency(spent)}
                  </span>
                  <span className="text-xs text-slate-400">Target: {formatCurrency(limit)}</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-2.5">
                  {isOver
                    ? `Over budget by ${formatCurrency(spent - limit)}`
                    : `${formatCurrency(Math.max(limit - spent, 0))} remaining this month`}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No category budgets set yet — Create your budget.</p>
      )}

      <BudgetModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        budget={selectedBudget}
        refresh={fetchBudgets}
      />
    </div>
  );
}
