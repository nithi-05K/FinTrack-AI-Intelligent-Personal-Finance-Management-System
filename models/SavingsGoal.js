const mongoose = require('mongoose');

const contributionSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: [0, 'Contribution amount must be non‑negative'] },
    date: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: 200 },
  },
  { _id: false }
);

const savingsGoalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    goalName: { type: String, required: true, trim: true },
    description: { type: String, trim: true, maxlength: 500 },
    targetAmount: { type: Number, required: true, min: [0, 'Target amount must be non‑negative'] },
    currentAmount: { type: Number, default: 0, min: [0, 'Current amount cannot be negative'] },
    targetDate: { type: Date },
    status: {
      type: String,
      enum: ['active', 'completed', 'failed'],
      default: 'active',
    },
    contributions: { type: [contributionSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.models.SavingsGoal || mongoose.model('SavingsGoal', savingsGoalSchema);

