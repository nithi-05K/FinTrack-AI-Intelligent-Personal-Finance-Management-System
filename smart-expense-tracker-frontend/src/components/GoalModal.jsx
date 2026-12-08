import React, { useState, useEffect } from 'react';
import { FiX, FiCheck, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { savingsGoalApi } from '../services/api';

export default function GoalModal({ isOpen, onClose, goal = null, refresh }) {
  const isEdit = !!goal;
  const [goalName, setGoalName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (goal) {
      setGoalName(goal.goalName || '');
      setDescription(goal.description || '');
      setTargetAmount(goal.targetAmount?.toString() || '');
      setTargetDate(goal.targetDate ? new Date(goal.targetDate).toISOString().slice(0, 10) : '');
    } else {
      setGoalName('');
      setDescription('');
      setTargetAmount('');
      setTargetDate('');
    }
    setError('');
  }, [goal, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!goalName) return setError('Goal name required');
    if (!targetAmount || isNaN(Number(targetAmount)) || Number(targetAmount) <= 0) return setError('Enter a positive target amount');
    try {
      const payload = {
        goalName,
        description,
        targetAmount: Number(targetAmount),
        ...(targetDate && { targetDate })
      };
      if (isEdit) {
        await savingsGoalApi.update(goal._id, payload);
      } else {
        await savingsGoalApi.create(payload);
      }
      refresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  const handleDelete = async () => {
    if (!goal) return;
    if (!window.confirm('Delete this goal?')) return;
    try {
      await savingsGoalApi.delete(goal._id);
      refresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg p-6 shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">{isEdit ? 'Edit Goal' : 'Create Goal'}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800">
            <FiX />
          </button>
        </div>
        {error && (
          <div className="p-2 mb-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 rounded">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Goal Name</label>
            <input
              type="text"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              className="w-full border rounded p-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Target Amount</label>
            <input
              type="number"
              min="1"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="w-full border rounded p-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Target Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            {isEdit && (
              <button type="button" onClick={handleDelete} className="px-4 py-2 bg-rose-100 text-rose-700 rounded hover:bg-rose-200">
                <FiTrash2 className="inline mr-1" /> Delete
              </button>
            )}
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded flex items-center">
              <FiCheck className="mr-1" /> Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
