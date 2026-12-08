const mongoose = require('mongoose');

// Reuse expense categories for budgeting purposes
const { EXPENSE_CATEGORIES } = require('./Expense');

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // For category budgets, specify a category; for overall budgets, this field is omitted
    category: {
      type: String,
      enum: EXPENSE_CATEGORIES,
      required: function() { return this.budgetType === 'category'; },
    },
    // Budget type: 'category' (default) or 'overall'
    budgetType: {
      type: String,
      enum: ['overall', 'category'],
      default: 'category',
    },


    month: {
      // Format: YYYY-MM (e.g., 2023-11)
      type: String,
      required: true,
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format'],
    },
    monthlyLimit: {
      type: Number,
      required: true,
      min: [0, 'Monthly limit cannot be negative'],
    },
  },
  { timestamps: true }
);

// Ensure a user cannot have duplicate budget for same category & month
budgetSchema.index(
  { userId: 1, category: 1, month: 1 },
  { unique: true, partialFilterExpression: { budgetType: 'category' } }
);
// Ensure a user cannot have duplicate overall budget for same month
budgetSchema.index(
  { userId: 1, budgetType: 1, month: 1 },
  { unique: true, partialFilterExpression: { budgetType: 'overall' } }
);

// Export model
module.exports = mongoose.models.Budget || mongoose.model('Budget', budgetSchema);


