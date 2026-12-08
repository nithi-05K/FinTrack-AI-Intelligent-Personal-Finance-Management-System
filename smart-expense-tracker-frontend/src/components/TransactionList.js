import React, { useState, useMemo } from "react";
import {
  FiSearch,
  FiFilter,
  FiArrowUpRight,
  FiArrowDownLeft,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiPlus,
  FiDownload,
} from "react-icons/fi";
import { formatCurrency, formatDateDisplay, exportTransactionsToCSV } from "../utils/formatters";
import { CATEGORY_COLORS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../constants/categories";

export default function TransactionList({
  transactions = [],
  totalCount,
  onEditTransaction,
  onDeleteTransaction,
  onViewTransaction,
  onOpenAddModal,
  loading = false,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all"); // 'all' | 'income' | 'expense'
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc"); // date-desc, date-asc, amount-desc, amount-asc, title-asc
  const [transactionToDelete, setTransactionToDelete] = useState(null);

  // Derive distinct categories present in transactions + standard categories
  const allCategories = useMemo(() => {
    const set = new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]);
    transactions.forEach((t) => {
      if (t.category && t.category.trim()) set.add(t.category.trim());
    });
    return Array.from(set).sort();
  }, [transactions]);

  // Filter & Sort Pipeline
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((item) => {
        // Type filter
        if (selectedType !== "all" && item.type !== selectedType) {
          return false;
        }

        // Category filter
        if (selectedCategory !== "all") {
          const itemCat = item.category || "Uncategorized";
          if (itemCat.toLowerCase() !== selectedCategory.toLowerCase()) {
            return false;
          }
        }

        // Search Query filter (matches title, category, description, paymentMethod)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const titleMatch = item.title?.toLowerCase().includes(q);
          const categoryMatch = item.category?.toLowerCase().includes(q);
          const descMatch = item.description?.toLowerCase().includes(q);
          const methodMatch = item.paymentMethod?.toLowerCase().includes(q);
          if (!titleMatch && !categoryMatch && !descMatch && !methodMatch) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const dateA = a.date || (a.createdAt ? a.createdAt.split("T")[0] : "");
        const dateB = b.date || (b.createdAt ? b.createdAt.split("T")[0] : "");
        const amountA = Number(a.amount) || 0;
        const amountB = Number(b.amount) || 0;

        switch (sortBy) {
          case "date-asc":
            return dateA.localeCompare(dateB) || new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
          case "amount-desc":
            return amountB - amountA;
          case "amount-asc":
            return amountA - amountB;
          case "title-asc":
            return (a.title || "").localeCompare(b.title || "");
          case "date-desc":
          default:
            return dateB.localeCompare(dateA) || new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
      });
  }, [transactions, selectedType, selectedCategory, searchQuery, sortBy]);

  const confirmDelete = async () => {
    if (transactionToDelete) {
      await onDeleteTransaction(transactionToDelete._id);
      setTransactionToDelete(null);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Search & Filter Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              placeholder="Search by title, category, payment method or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Action: Export CSV */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportTransactionsToCSV(filteredTransactions)}
              title="Export filtered transactions"
              className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <FiDownload className="text-sm text-slate-500" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filters & Sorting Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Type Selector */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setSelectedType("all")}
                className={`px-3 py-1 rounded-lg transition-all ${
                  selectedType === "all"
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedType("income")}
                className={`px-3 py-1 rounded-lg transition-all ${
                  selectedType === "income"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Income
              </button>
              <button
                onClick={() => setSelectedType("expense")}
                className={`px-3 py-1 rounded-lg transition-all ${
                  selectedType === "expense"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Expense
              </button>
            </div>

            {/* Category Filter Dropdown */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="Uncategorized">Uncategorized</option>
                {allCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline flex items-center gap-1">
              <FiFilter className="text-slate-400" /> Sort by:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="date-desc">Date (Newest First)</option>
              <option value="date-asc">Date (Oldest First)</option>
              <option value="amount-desc">Amount (High to Low)</option>
              <option value="amount-asc">Amount (Low to High)</option>
              <option value="title-asc">Title (A to Z)</option>
            </select>
          </div>
        </div>

        {/* Result summary indicator */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-0.5">
          <span>
            Showing <strong className="text-slate-700 dark:text-slate-200">{filteredTransactions.length}</strong> of{" "}
            <strong>{totalCount !== undefined ? totalCount : transactions.length}</strong> transactions
          </span>
          {(selectedType !== "all" || selectedCategory !== "all" || searchQuery) && (
            <button
              onClick={() => {
                setSelectedType("all");
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Transactions Table / List View */}
      {loading ? (
        <div className="p-12 text-center">
          <div className="w-8 h-8 border-3 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500">Loading transactions from MongoDB Atlas...</p>
        </div>
      ) : filteredTransactions.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center max-w-sm mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <FiSearch className="text-2xl" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
            No transactions found
          </h3>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            {searchQuery || selectedType !== "all" || selectedCategory !== "all"
              ? "No transactions match your current filters. Try resetting the filters or modifying your query."
              : "You haven't recorded any income or expense yet. Get started by adding your first transaction!"}
          </p>
          <div className="flex items-center justify-center gap-2">
            {searchQuery || selectedType !== "all" || selectedCategory !== "all" ? (
              <button
                onClick={() => {
                  setSelectedType("all");
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-xl"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={() => onOpenAddModal("expense")}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl flex items-center gap-1.5 shadow-sm shadow-emerald-600/30"
              >
                <FiPlus /> Add First Transaction
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Data Table View */
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-4">Transaction</th>
                <th className="py-3 px-4 hidden sm:table-cell">Category</th>
                <th className="py-3 px-4 hidden md:table-cell">Date</th>
                <th className="py-3 px-4 hidden lg:table-cell">Method</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
              {filteredTransactions.map((item) => {
                const isIncome = item.type === "income";
                const catColor = CATEGORY_COLORS[item.category] || "#94A3B8";

                return (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    onClick={() => onViewTransaction(item)}
                  >
                    {/* Title & Type Icon */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            isIncome
                              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40"
                              : "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40"
                          }`}
                        >
                          {isIncome ? <FiArrowUpRight className="text-sm" /> : <FiArrowDownLeft className="text-sm" />}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white capitalize">
                            {item.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5 sm:hidden">
                            <span
                              className="w-1.5 h-1.5 rounded-full inline-block"
                              style={{ backgroundColor: catColor }}
                            ></span>
                            <span className="text-[11px] text-slate-400 font-medium">
                              {item.category || "Uncategorized"}
                            </span>
                            <span className="text-[10px] text-slate-300 dark:text-slate-600">•</span>
                            <span className="text-[11px] text-slate-400">
                              {formatDateDisplay(item.date, item.createdAt)}
                            </span>
                          </div>
                          {item.description && (
                            <p className="text-[11px] text-slate-400 line-clamp-1 max-w-xs hidden sm:block">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category Badge */}
                    <td className="py-3.5 px-4 hidden sm:table-cell">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60">
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: catColor }}
                        ></span>
                        <span>{item.category || "Uncategorized"}</span>
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 hidden md:table-cell text-slate-500 dark:text-slate-400 text-xs">
                      {formatDateDisplay(item.date, item.createdAt)}
                    </td>

                    {/* Payment Method */}
                    <td className="py-3.5 px-4 hidden lg:table-cell text-slate-500 dark:text-slate-400 text-xs">
                      {item.paymentMethod || "—"}
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4 text-right font-bold whitespace-nowrap">
                      <span
                        className={
                          isIncome
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }
                      >
                        {isIncome ? "+" : "-"} {formatCurrency(item.amount)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td
                      className="py-3.5 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onViewTransaction(item)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <FiEye className="text-sm" />
                        </button>
                        <button
                          onClick={() => onEditTransaction(item)}
                          title="Edit Transaction"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <FiEdit2 className="text-sm" />
                        </button>
                        <button
                          onClick={() => setTransactionToDelete(item)}
                          title="Delete Transaction"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <FiTrash2 className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {transactionToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <FiTrash2 className="text-xl" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white text-center mb-1">
              Delete Transaction?
            </h3>
            <p className="text-xs text-slate-500 text-center mb-5 leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-800 dark:text-slate-200">"{transactionToDelete.title}"</strong> ({formatCurrency(transactionToDelete.amount)})? This action cannot be undone.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTransactionToDelete(null)}
                className="py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-sm shadow-rose-600/30 transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

