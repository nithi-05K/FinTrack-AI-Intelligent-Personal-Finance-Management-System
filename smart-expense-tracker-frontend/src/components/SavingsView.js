import React, { useEffect, useState } from "react";

import { savingsGoalApi } from "../services/api";
import { FiTarget, FiShield, FiTrendingUp, FiPlus, FiEdit2, FiTrash2 } from "react-icons/fi";
import { formatCurrency } from "../utils/formatters";
import GoalModal from "./GoalModal";
import ContributionModal from "./ContributionModal";

export default function SavingsView({ transactions = [] }) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const netSavings = Math.max(0, totalIncome - totalExpense);

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [contribModalOpen, setContribModalOpen] = useState(false);
  const [contribGoalId, setContribGoalId] = useState(null);

  const fetchGoals = async () => {
    try {
      const data = await savingsGoalApi.getAll();
      setGoals(data);
    } catch (err) {
      console.error("Failed to load savings goals", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const openCreate = () => {
    setSelectedGoal(null);
    setModalOpen(true);
  };

  const openEdit = (g) => {
    setSelectedGoal(g);
    setModalOpen(true);
  };

  const openContribution = (goalId) => {
    setContribGoalId(goalId);
    setContribModalOpen(true);
  };

  if (loading) return <p className="text-sm text-slate-500">Loading savings goals…</p>;

  const activeGoals = goals.filter((g) => g.status !== "completed");
  const completedGoals = goals.filter((g) => g.status === "completed");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FiTarget className="text-emerald-500" />
          <span>Savings &amp; Financial Goals</span>
        </h2>
        <button onClick={openCreate} className="px-3 py-1 bg-emerald-600 text-white rounded flex items-center gap-1">
          <FiPlus /> Add Goal
        </button>
      </div>

      {/* Active Goals */}
      {activeGoals.length ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {activeGoals.map((goal) => {
            const percentage = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            const isOver = goal.currentAmount > goal.targetAmount;
            const Icon = goal.icon ? goal.icon : FiShield;
            return (
              <div key={goal._id} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
                      <Icon className="text-lg" />
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${isOver ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200" : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200"}`}>
                      {percentage}%
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">{goal.goalName}</h3>
                  {goal.description && <p className="text-xs text-slate-400 mb-2">{goal.description}</p>}
                  <p className="text-xs text-slate-400 mb-4">Target: {formatCurrency(goal.targetAmount)}</p>
                  <div className="mb-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Saved</span>
                      <span className="font-extrabold text-slate-900 dark:text-white">{formatCurrency(goal.currentAmount)}</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${isOver ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex justify-between items-center">
                  {goal.targetAmount - goal.currentAmount > 0
                    ? `${formatCurrency(goal.targetAmount - goal.currentAmount)} needed`
                    : "Goal reached! 🎉"}
                  <div className="flex space-x-2">
                    <button onClick={() => openContribution(goal._id)} className="text-sm text-emerald-600 hover:underline">Add Contribution</button>
                    <button onClick={() => openEdit(goal)} className="text-sm text-slate-600 hover:underline">Edit</button>
                    <button onClick={async () => { if (window.confirm('Delete this goal?')) { await savingsGoalApi.delete(goal._id); fetchGoals(); } }} className="text-sm text-rose-600 hover:underline">Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No active savings goals. Create one.</p>
      )}

      {/* Completed Goals */}
      {completedGoals.length ? (
        <div>
          <h3 className="text-md font-semibold mt-6 mb-2 text-slate-800 dark:text-slate-200">Completed Goals</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {completedGoals.map((goal) => (
              <div key={goal._id} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="font-bold text-slate-900 dark:text-white">{goal.goalName}</h4>
                <p className="text-xs text-slate-500">Target: {formatCurrency(goal.targetAmount)}</p>
                <p className="text-xs text-slate-500">Saved: {formatCurrency(goal.currentAmount)}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <GoalModal isOpen={modalOpen} onClose={() => setModalOpen(false)} goal={selectedGoal} refresh={fetchGoals} />
      <ContributionModal isOpen={contribModalOpen} onClose={() => setContribModalOpen(false)} goalId={contribGoalId} refresh={fetchGoals} />
    </div>
  );
}
