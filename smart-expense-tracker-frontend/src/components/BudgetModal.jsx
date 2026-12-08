import React, { useState, useEffect } from 'react';
import { FiX, FiCheck, FiTrash2 } from 'react-icons/fi';
import { budgetApi } from '../services/api';
import { EXPENSE_CATEGORIES } from '../constants/categories';

const getCurrentMonth = () => new Date().toISOString().slice(0, 7);

const normalizeCategoryOption = (value) => {
  if (!value || typeof value !== 'string') return '';
  const match = EXPENSE_CATEGORIES.find(
    (cat) => cat.toLowerCase() === value.trim().toLowerCase()
  );
  return match || value;
};

export default function BudgetModal({ isOpen, onClose, budget = null, refresh }) {
  const isEdit = !!budget;
  const [type, setType] = useState('category'); // 'category' or 'overall'
  const [month, setMonth] = useState(getCurrentMonth());
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (budget) {
      setType(budget.budgetType || 'category');
      setMonth(budget.month || getCurrentMonth());
      setCategory(
        budget.budgetType === 'category'
          ? normalizeCategoryOption(budget.category) || EXPENSE_CATEGORIES[0]
          : ''
      );
      setLimit(budget.monthlyLimit?.toString() || '');
    } else {
      setType('category');
      setMonth(getCurrentMonth());
      setCategory(EXPENSE_CATEGORIES[0]);
      setLimit('');
    }
    setError('');
    setSubmitting(false);
  }, [budget, isOpen]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    if (nextType === 'overall') {
      setCategory('');
    } else if (!category) {
      setCategory(EXPENSE_CATEGORIES[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!month) return setError('Month is required');
    if (type === 'category' && !category) return setError('Category is required');
    if (!limit || isNaN(Number(limit)) || Number(limit) <= 0) {
      return setError('Enter a positive limit');
    }

    try {
      setSubmitting(true);
      setError('');
      const payload = {
        month,
        monthlyLimit: Number(limit),
        budgetType: type,
        ...(type === 'category' ? { category } : {}),
      };
      if (isEdit) {
        await budgetApi.update(budget._id, payload);
      } else {
        await budgetApi.create(payload);
      }
      await refresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!budget) return;
    if (!window.confirm('Delete this budget?')) return;
    try {
      setSubmitting(true);
      await budgetApi.delete(budget._id);
      await refresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {isEdit ? 'Edit Budget' : 'Create Budget'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <FiX />
          </button>
        </div>
        {error && (
          <div className="p-2.5 mb-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm rounded-lg">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Budget Type
            </label>
            <select
              value={type}
              disabled={isEdit}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg p-2 disabled:opacity-60"
            >
              <option value="category">Category Budget</option>
              <option value="overall">Overall Budget</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Month (YYYY-MM)
            </label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg p-2"
              required
            />
          </div>
          {type === 'category' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg p-2"
                required
              >
                <option value="" disabled>
                  Select category
                </option>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Monthly Limit
            </label>
            <input
              type="number"
              min="1"
              step="any"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="Enter monthly spending limit"
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg p-2"
              required
            />
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            {isEdit && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleDelete}
                className="px-4 py-2 bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200 disabled:opacity-50"
              >
                <FiTrash2 className="inline mr-1" /> Delete
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center disabled:opacity-50"
            >
              <FiCheck className="mr-1" /> {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
