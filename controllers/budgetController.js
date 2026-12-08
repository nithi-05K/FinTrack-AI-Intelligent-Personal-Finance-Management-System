const mongoose = require('mongoose');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const { EXPENSE_CATEGORIES } = Expense;

// Helper to set no-store cache headers (same as expense controller)
const setNoCacheHeaders = (res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
};

// Normalize user-supplied category case-insensitively to canonical EXPENSE_CATEGORIES value
const normalizeCategory = (rawCategory) => {
  if (typeof rawCategory !== 'string') return null;
  const trimmed = rawCategory.trim();
  if (!trimmed) return null;
  const match = EXPENSE_CATEGORIES.find(
    (cat) => cat.toLowerCase() === trimmed.toLowerCase()
  );
  return match || null;
};

// Create a new budget
const addBudget = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    const { category, month, monthlyLimit, budgetType = 'category' } = req.body;

    if (!month || monthlyLimit === undefined || monthlyLimit === null || monthlyLimit === '') {
      return res.status(400).json({ message: 'month and monthlyLimit are required' });
    }

    const numericLimit = Number(monthlyLimit);
    if (!Number.isFinite(numericLimit) || numericLimit < 0) {
      return res.status(400).json({ message: 'monthlyLimit must be a valid non-negative number' });
    }

    // Validate month format
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({ message: 'Month must be in YYYY-MM format' });
    }

    const budgetPayload = {
      userId: req.user._id,
      month,
      monthlyLimit: numericLimit,
      budgetType,
    };

    // Validate budget type and normalize category
    if (budgetType === 'overall') {
      if (typeof category === 'string' ? category.trim() !== '' : Boolean(category)) {
        return res.status(400).json({ message: 'Category must not be set for overall budget' });
      }
    } else if (budgetType === 'category') {
      if (!category || (typeof category === 'string' && !category.trim())) {
        return res.status(400).json({ message: 'category is required for category budget' });
      }
      const canonicalCategory = normalizeCategory(category);
      if (!canonicalCategory) {
        return res.status(400).json({
          message: `Invalid category '${category}'. Allowed categories: ${EXPENSE_CATEGORIES.join(', ')}`,
        });
      }
      budgetPayload.category = canonicalCategory;
    } else {
      return res.status(400).json({ message: 'Invalid budgetType value' });
    }

    const budget = await Budget.create(budgetPayload);
    return res.status(201).json({ message: 'Budget created', budget });
  } catch (error) {
    if (error.code === 11000) {
      const dupField = error.keyPattern && error.keyPattern.budgetType ? 'overall budget' : 'category budget';
      return res.status(409).json({ message: `Budget for this ${dupField} already exists` });
    }
    console.error('Add budget error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all budgets for the authenticated user with spending summary
const getBudgets = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    // Normal Mongoose query automatically casts req.user._id
    const budgets = await Budget.find({ userId: req.user._id }).lean();

    // Aggregation pipelines require an ObjectId instance
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);

    // Aggregate overall expense spending per month across authenticated user's expense transactions
    const overallSpendingAgg = await Expense.aggregate([
      { $match: { userId: userObjectId, type: 'expense' } },
      {
        $group: {
          _id: { $substr: ['$date', 0, 7] }, // month prefix YYYY-MM
          totalSpent: { $sum: '$amount' },
        },
      },
    ]);

    const monthSpendMap = {};
    overallSpendingAgg.forEach((doc) => {
      monthSpendMap[doc._id] = doc.totalSpent;
    });

    // Aggregate category-wise expense spending grouped by month + category
    const categorySpendingAgg = await Expense.aggregate([
      { $match: { userId: userObjectId, type: 'expense' } },
      {
        $group: {
          _id: {
            month: { $substr: ['$date', 0, 7] },
            category: '$category',
          },
          totalSpent: { $sum: '$amount' },
        },
      },
    ]);

    const categorySpendMap = {};
    categorySpendingAgg.forEach((doc) => {
      const key = `${doc._id.month}::${(doc._id.category || '').toLowerCase()}`;
      categorySpendMap[key] = (categorySpendMap[key] || 0) + doc.totalSpent;
    });

    const enriched = budgets.map((b) => {
      const monthPrefix = b.month;
      let totalSpent = 0;
      if (b.budgetType === 'overall') {
        totalSpent = monthSpendMap[monthPrefix] || 0;
      } else {
        const key = `${monthPrefix}::${(b.category || '').toLowerCase()}`;
        totalSpent = categorySpendMap[key] || 0;
      }
      const remaining = Math.max(b.monthlyLimit - totalSpent, 0);
      const utilization = b.monthlyLimit > 0 ? (totalSpent / b.monthlyLimit) * 100 : 0;
      return {
        ...b,
        totalSpent,
        remaining,
        utilization: Number(utilization.toFixed(2)),
      };
    });

    return res.status(200).json(enriched);
  } catch (error) {
    console.error('Get budgets error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update an existing budget
const updateBudget = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid budget ID' });
    }

    const existingBudget = await Budget.findOne({ _id: id, userId: req.user._id });
    if (!existingBudget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    const updates = {};
    const { month, monthlyLimit, category } = req.body;

    if (month !== undefined) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({ message: 'Month must be in YYYY-MM format' });
      }
      updates.month = month;
    }

    if (monthlyLimit !== undefined) {
      const numericLimit = Number(monthlyLimit);
      if (!Number.isFinite(numericLimit) || numericLimit < 0) {
        return res.status(400).json({ message: 'monthlyLimit must be a valid non-negative number' });
      }
      updates.monthlyLimit = numericLimit;
    }

    if (category !== undefined && category !== null && String(category).trim() !== '') {
      if (existingBudget.budgetType === 'overall') {
        return res.status(400).json({ message: 'Category must not be set for overall budget' });
      }
      const canonicalCategory = normalizeCategory(category);
      if (!canonicalCategory) {
        return res.status(400).json({
          message: `Invalid category '${category}'. Allowed categories: ${EXPENSE_CATEGORIES.join(', ')}`,
        });
      }
      updates.category = canonicalCategory;
    }

    const budget = await Budget.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    return res.status(200).json({ message: 'Budget updated', budget });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Another budget with same category and month exists' });
    }
    console.error('Update budget error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a budget
const deleteBudget = async (req, res) => {
  try {
    setNoCacheHeaders(res);
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid budget ID' });
    }
    const budget = await Budget.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }
    return res.status(200).json({ message: 'Budget deleted' });
  } catch (error) {
    console.error('Delete budget error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { addBudget, getBudgets, updateBudget, deleteBudget };
