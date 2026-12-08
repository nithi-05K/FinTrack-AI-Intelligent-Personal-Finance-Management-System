import React, { useState, useEffect } from "react";
import {
  FiX,
  FiPlusCircle,
  FiEdit2,
  FiCalendar,
  FiCreditCard,
  FiTag,
  FiFileText,
} from "react-icons/fi";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from "../constants/categories";

export default function TransactionModal({
  isOpen,
  onClose,
  onSubmit,
  transactionToEdit = null,
  initialType = "expense",
}) {
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Other");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Populate or reset form whenever modal opens or transactionToEdit changes
  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.type || "expense");
      setTitle(transactionToEdit.title || "");
      setAmount(transactionToEdit.amount ? String(transactionToEdit.amount) : "");
      setCategory(transactionToEdit.category || (transactionToEdit.type === "income" ? "Salary" : "Food"));
      
      const txDate = transactionToEdit.date 
        ? transactionToEdit.date 
        : (transactionToEdit.createdAt ? transactionToEdit.createdAt.split("T")[0] : new Date().toISOString().split("T")[0]);
      setDate(txDate);

      setPaymentMethod(transactionToEdit.paymentMethod || "Other");
      setDescription(transactionToEdit.description || "");
    } else {
      setType(initialType);
      setTitle("");
      setAmount("");
      setCategory(initialType === "income" ? "Salary" : "Food");
      setDate(new Date().toISOString().split("T")[0]);
      setPaymentMethod("Other");
      setDescription("");
    }
    setError("");
  }, [isOpen, transactionToEdit, initialType]);

  // Adjust default category if user toggles between income and expense
  const handleTypeChange = (newType) => {
    setType(newType);
    if (newType === "income") {
      if (!INCOME_CATEGORIES.includes(category)) {
        setCategory("Salary");
      }
    } else {
      if (!EXPENSE_CATEGORIES.includes(category)) {
        setCategory("Food");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Client-side validations matching backend constraints
    if (!title.trim()) {
      setError("Please enter a transaction title.");
      return;
    }

    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter a valid positive amount greater than 0.");
      return;
    }

    if (description && description.length > 500) {
      setError("Description cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit({
        id: transactionToEdit?._id,
        title: title.trim(),
        amount: numAmount,
        type,
        category: category || (type === "income" ? "Salary" : "Other"),
        date: date || new Date().toISOString().split("T")[0],
        paymentMethod: paymentMethod || "Other",
        description: description.trim(),
      });
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to save transaction.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const currentCategories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden transition-all transform animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                transactionToEdit
                  ? "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400"
                  : type === "income"
                  ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400"
              }`}
            >
              {transactionToEdit ? <FiEdit2 className="text-lg" /> : <FiPlusCircle className="text-lg" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {transactionToEdit ? "Edit Transaction" : "New Transaction"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {transactionToEdit
                  ? "Update transaction details in MongoDB"
                  : "Add an income or expense record to MongoDB"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Type Segmented Buttons */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
              <button
                type="button"
                onClick={() => handleTypeChange("income")}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                  type === "income"
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                + Income
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("expense")}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                  type === "expense"
                    ? "bg-rose-600 text-white shadow-sm shadow-rose-600/30"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                - Expense
              </button>
            </div>
          </div>

          {/* Title Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Title / Description <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder={type === "income" ? "e.g., Monthly Salary, Consulting" : "e.g., Grocery Shopping, Uber"}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all placeholder:text-slate-400"
              required
            />
          </div>

          {/* Amount & Category row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  ₹
                </span>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all font-semibold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <FiTag className="text-slate-400" />
                <span>Category</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              >
                {currentCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Payment Method row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <FiCalendar className="text-slate-400" />
                <span>Date</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <FiCreditCard className="text-slate-400" />
                <span>Payment Method</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description Textarea */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <FiFileText className="text-slate-400" />
                <span>Notes / Description (Optional)</span>
              </label>
              <span className="text-[11px] text-slate-400">
                {description.length}/500
              </span>
            </div>
            <textarea
              rows="2"
              placeholder="Add optional notes, receipt details, or tags..."
              value={description}
              maxLength={500}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all placeholder:text-slate-400 resize-none"
            ></textarea>
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  <span>Saving...</span>
                </>
              ) : (
                <span>{transactionToEdit ? "Update Transaction" : "Save Transaction"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

