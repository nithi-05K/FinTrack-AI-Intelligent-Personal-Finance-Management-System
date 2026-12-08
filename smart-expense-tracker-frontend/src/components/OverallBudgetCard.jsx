import React from 'react';
import { formatCurrency } from '../utils/formatters';
import { FiAlertCircle, FiCheckCircle, FiAlertTriangle, FiEdit2 } from 'react-icons/fi';

export default function OverallBudgetCard({ budget, onEdit }) {
  if (!budget) return null;
  const { month, monthlyLimit, totalSpent = 0, utilization = 0 } = budget;
  const remaining = Math.max(monthlyLimit - totalSpent, 0);
  const isOver = totalSpent > monthlyLimit;
  const isWarning = !isOver && utilization >= 80;
  const displayPercentage = Math.round(utilization);
  const barWidth = Math.min(100, displayPercentage);

  const badgeClasses = isOver
    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200'
    : isWarning
    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200'
    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200';

  const barColor = isOver ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Overall Budget – {month}
        </h3>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${badgeClasses}`}>
            {isOver ? <FiAlertCircle /> : isWarning ? <FiAlertTriangle /> : <FiCheckCircle />} {displayPercentage}%
          </span>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit overall budget for ${month}`}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <FiEdit2 />
            </button>
          )}
        </div>
      </div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xl font-extrabold text-slate-900 dark:text-white">
          {formatCurrency(totalSpent)}
        </span>
        <span className="text-xs text-slate-400">
          Limit: {formatCurrency(monthlyLimit)}
        </span>
      </div>
      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <p className="text-[11px] text-slate-400 mt-2.5">
        {isOver
          ? `Over budget by ${formatCurrency(totalSpent - monthlyLimit)}`
          : `${formatCurrency(remaining)} remaining this month`}
      </p>
    </div>
  );
}
