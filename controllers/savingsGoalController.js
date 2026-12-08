const mongoose = require('mongoose');
const SavingsGoal = require('../models/SavingsGoal');

// Helper to set no-store cache headers
const setNoCacheHeaders = (res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
};

// Create a new savings goal
const addGoal = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    const { goalName, description, targetAmount, targetDate } = req.body;
    if (!goalName || targetAmount === undefined) {
      return res.status(400).json({ message: 'goalName and targetAmount are required' });
    }
    const goal = await SavingsGoal.create({
      userId: req.user._id,
      goalName,
      description: description || '',
      targetAmount: Number(targetAmount),
      targetDate: targetDate ? new Date(targetDate) : undefined,
    });
    return res.status(201).json({ message: 'Savings goal created', goal });
  } catch (error) {
    console.error('Add savings goal error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all savings goals for the authenticated user, with computed progress
const getGoals = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    const goals = await SavingsGoal.find({ userId: req.user._id }).lean();
    const enriched = goals.map((g) => {
      const remaining = Math.max(g.targetAmount - g.currentAmount, 0);
      const progress = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
      return { ...g, remaining, progress: Number(progress.toFixed(2)) };
    });
    return res.status(200).json(enriched);
  } catch (error) {
    console.error('Get savings goals error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update an existing goal (fields: goalName, description, targetAmount, targetDate)
const updateGoal = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid goal ID' });
    }
    const updates = {};
    const { goalName, description, targetAmount, targetDate, status } = req.body;
    if (goalName !== undefined) updates.goalName = goalName;
    if (description !== undefined) updates.description = description;
    if (targetAmount !== undefined) updates.targetAmount = Number(targetAmount);
    if (targetDate !== undefined) updates.targetDate = new Date(targetDate);
    if (status !== undefined) updates.status = status; // allow admin changes
    const goal = await SavingsGoal.findOneAndUpdate({ _id: id, userId: req.user._id }, updates, { new: true });
    if (!goal) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }
    return res.status(200).json({ message: 'Goal updated', goal });
  } catch (error) {
    console.error('Update savings goal error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a goal
const deleteGoal = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid goal ID' });
    }
    const goal = await SavingsGoal.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }
    return res.status(200).json({ message: 'Goal deleted' });
  } catch (error) {
    console.error('Delete savings goal error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add a contribution to a goal (POST /api/savings-goals/:id/contributions)
const addContribution = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid goal ID' });
    }
    const { amount, note } = req.body;
    if (amount === undefined) {
      return res.status(400).json({ message: 'Contribution amount is required' });
    }
    const goal = await SavingsGoal.findOne({ _id: id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }
    const contribution = { amount: Number(amount), note: note || '' };
    goal.contributions.push(contribution);
    goal.currentAmount = (goal.currentAmount || 0) + contribution.amount;
    // Auto-complete status if target reached
    if (goal.currentAmount >= goal.targetAmount) {
      goal.status = 'completed';
    }
    await goal.save();
    return res.status(201).json({ message: 'Contribution added', contribution, goal });
  } catch (error) {
    console.error('Add contribution error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { addGoal, getGoals, updateGoal, deleteGoal, addContribution };
