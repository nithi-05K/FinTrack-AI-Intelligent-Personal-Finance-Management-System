import React from "react";
import {
  FiX,
  FiEdit2,
  FiTrash2,
  FiCalendar,
  FiCreditCard,
  FiTag,
  FiClock,
  FiDatabase,
} from "react-icons/fi";
import { formatCurrency, formatDateDisplay } from "../utils/formatters";
import { CATEGORY_COLORS } from "../constants/categories";

export default function TransactionDetailsModal({
  transaction,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}) {
  if (!isOpen || !transaction) return null;

  const isIncome = transaction.type === "income";
  const categoryColor = CATEGORY_COLORS[transaction.category] || "#94A3B8";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden transition-all transform animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                isIncome
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40"
              }`}
            >
              {transaction.type}
            </span>
            <span className="text-xs text-slate-400">Transaction Details</span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Main Title & Big Amount */}
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white capitalize">
              {transaction.title}
            </h3>
            <div className="mt-2 text-3xl font-extrabold tracking-tight">
              <span className={isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>
                {isIncome ? "+" : "-"} {formatCurrency(transaction.amount)}
              </span>
            </div>
          </div>

          {/* Key-Value Details */}
          <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
            {/* Category */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 text-xs">
                <FiTag /> Category
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: categoryColor }}
                ></span>
                {transaction.category || "Uncategorized"}
              </span>
            </div>

            {/* Date */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 text-xs">
                <FiCalendar /> Transaction Date
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                {formatDateDisplay(transaction.date, transaction.createdAt)}
              </span>
            </div>

            {/* Payment Method */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 text-xs">
                <FiCreditCard /> Payment Method
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                {transaction.paymentMethod || "—"}
              </span>
            </div>

            {/* Created Timestamp */}
            {transaction.createdAt && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 text-xs">
                  <FiClock /> Recorded On
                </span>
                <span className="text-slate-600 dark:text-slate-300 text-xs">
                  {new Date(transaction.createdAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>
            )}

            {/* MongoDB Record ID */}
            {transaction._id && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 text-xs">
                  <FiDatabase /> Document ID
                </span>
                <span className="font-mono text-[11px] text-slate-400 truncate max-w-[200px]" title={transaction._id}>
                  {transaction._id}
                </span>
              </div>
            )}
          </div>

          {/* Description Section */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Description / Notes
            </span>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-700 dark:text-slate-300 min-h-[48px] whitespace-pre-wrap">
              {transaction.description && transaction.description.trim() ? (
                transaction.description
              ) : (
                <span className="italic text-slate-400">No description provided</span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              onClick={() => {
                onClose();
                onDelete(transaction._id);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-1.5"
            >
              <FiTrash2 /> Delete
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(transaction);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors flex items-center gap-1.5"
            >
              <FiEdit2 /> Edit Transaction
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

