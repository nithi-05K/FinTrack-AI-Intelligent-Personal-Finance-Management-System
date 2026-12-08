const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');

const setNoCacheHeaders = (res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
};

const roundTwo = (value) => Number((Number(value) || 0).toFixed(2));

const getPreviousMonth = (monthStr, offset = 1) => {
  const [yearStr, monthNumStr] = monthStr.split('-');
  const d = new Date(Date.UTC(Number(yearStr), Number(monthNumStr) - 1 - offset, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

const formatMonthLabel = (monthStr) => {
  const [yearStr, monthNumStr] = monthStr.split('-');
  const d = new Date(Date.UTC(Number(yearStr), Number(monthNumStr) - 1, 1));
  return d.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

const resolveTransactionMonth = (tx) => {
  if (typeof tx.date === 'string' && /^\d{4}-\d{2}/.test(tx.date.trim())) {
    return tx.date.trim().slice(0, 7);
  }
  if (tx.createdAt) {
    const parsed = new Date(tx.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 7);
    }
  }
  return null;
};

const resolveContributionMonth = (contribution) => {
  if (!contribution?.date) return null;
  const parsed = new Date(contribution.date);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 7);
};

const calcPercentDelta = (current, previous) => {
  if (previous <= 0) return null;
  return roundTwo(((current - previous) / previous) * 100);
};

const buildAnalyticsSummary = ({ expenses, budgets, goals, selectedMonth, trendMonths = 6 }) => {
  const previousMonth = getPreviousMonth(selectedMonth, 1);

  // Build chronological list of months for trend charts (oldest -> selectedMonth)
  const trendMonthKeys = [];
  for (let i = trendMonths - 1; i >= 0; i -= 1) {
    trendMonthKeys.push(getPreviousMonth(selectedMonth, i));
  }

  const monthlyMap = {};
  const ensureMonthBucket = (mKey) => {
    if (!monthlyMap[mKey]) {
      monthlyMap[mKey] = {
        month: mKey,
        label: formatMonthLabel(mKey),
        income: 0,
        expenses: 0,
        savingsContributions: 0,
        incomeCount: 0,
        expenseCount: 0,
      };
    }
    return monthlyMap[mKey];
  };

  trendMonthKeys.forEach(ensureMonthBucket);
  ensureMonthBucket(previousMonth);
  ensureMonthBucket(selectedMonth);

  const selectedMonthTransactions = [];
  const selectedCategoryMap = {};

  for (const tx of expenses) {
    const txMonth = resolveTransactionMonth(tx);
    if (!txMonth) continue;

    const amount = Number(tx.amount) || 0;
    const bucket = monthlyMap[txMonth];
    if (bucket) {
      if (tx.type === 'income') {
        bucket.income += amount;
        bucket.incomeCount += 1;
      } else if (tx.type === 'expense') {
        bucket.expenses += amount;
        bucket.expenseCount += 1;
      }
    }

    if (txMonth === selectedMonth) {
      selectedMonthTransactions.push({
        _id: tx._id,
        title: tx.title,
        amount: roundTwo(amount),
        type: tx.type,
        category: tx.category || 'Uncategorized',
        date: tx.date || (tx.createdAt ? new Date(tx.createdAt).toISOString().slice(0, 10) : ''),
        paymentMethod: tx.paymentMethod || 'Other',
      });

      const cat = (tx.category || 'Uncategorized').trim() || 'Uncategorized';
      if (!selectedCategoryMap[cat]) {
        selectedCategoryMap[cat] = {
          category: cat,
          income: 0,
          expenses: 0,
          count: 0,
        };
      }
      selectedCategoryMap[cat].count += 1;
      if (tx.type === 'income') {
        selectedCategoryMap[cat].income += amount;
      } else if (tx.type === 'expense') {
        selectedCategoryMap[cat].expenses += amount;
      }
    }
  }

  // Savings goal contributions are tracked separately from ordinary expenses (no double counting)
  let totalTargetAmount = 0;
  let totalSavedAmount = 0;
  let activeGoalsCount = 0;
  let completedGoalsCount = 0;
  let selectedMonthContributionsCount = 0;

  const goalBreakdown = goals.map((g) => {
    const targetAmount = roundTwo(g.targetAmount);
    const currentAmount = roundTwo(g.currentAmount);
    const remainingAmount = roundTwo(Math.max(targetAmount - currentAmount, 0));
    const completionPercent =
      targetAmount > 0 ? roundTwo((currentAmount / targetAmount) * 100) : 0;

    totalTargetAmount += targetAmount;
    totalSavedAmount += currentAmount;
    if (g.status === 'completed') completedGoalsCount += 1;
    else if (g.status === 'active') activeGoalsCount += 1;

    let goalSelectedMonthContrib = 0;
    const contributions = Array.isArray(g.contributions) ? g.contributions : [];
    for (const c of contributions) {
      const cMonth = resolveContributionMonth(c);
      const cAmount = Number(c.amount) || 0;
      if (cMonth && monthlyMap[cMonth]) {
        monthlyMap[cMonth].savingsContributions += cAmount;
      }
      if (cMonth === selectedMonth) {
        goalSelectedMonthContrib += cAmount;
        selectedMonthContributionsCount += 1;
      }
    }

    return {
      _id: g._id,
      goalName: g.goalName,
      status: g.status,
      targetAmount,
      currentAmount,
      remainingAmount,
      completionPercent,
      selectedMonthContributionsAmount: roundTwo(goalSelectedMonthContrib),
    };
  });

  const finalizeBucket = (b) => {
    const income = roundTwo(b.income);
    const expensesVal = roundTwo(b.expenses);
    const netCashFlow = roundTwo(income - expensesVal);
    const savingsContributions = roundTwo(b.savingsContributions);
    const savingsRate = income > 0 ? roundTwo((netCashFlow / income) * 100) : 0;
    return {
      month: b.month,
      label: b.label,
      income,
      expenses: expensesVal,
      netCashFlow,
      savingsContributions,
      savingsRate,
      incomeCount: b.incomeCount,
      expenseCount: b.expenseCount,
    };
  };

  const currentSummary = finalizeBucket(monthlyMap[selectedMonth]);
  const previousSummary = finalizeBucket(monthlyMap[previousMonth]);
  const monthlyTrends = trendMonthKeys.map((mKey) => finalizeBucket(monthlyMap[mKey]));

  // Category-wise breakdown for selectedMonth
  const totalSelectedExpenses = currentSummary.expenses;
  const categoryBreakdown = Object.values(selectedCategoryMap)
    .map((c) => {
      const exp = roundTwo(c.expenses);
      const inc = roundTwo(c.income);
      return {
        category: c.category,
        income: inc,
        expenses: exp,
        netImpact: roundTwo(inc - exp),
        count: c.count,
        expenseSharePercent:
          totalSelectedExpenses > 0 ? roundTwo((exp / totalSelectedExpenses) * 100) : 0,
      };
    })
    .sort((a, b) => b.expenses - a.expenses || b.income - a.income);

  const expenseBreakdown = categoryBreakdown
    .filter((c) => c.expenses > 0)
    .map((c) => ({
      category: c.category,
      amount: c.expenses,
      count: c.count,
      percentage: c.expenseSharePercent,
    }));

  // Budget summary for selectedMonth
  const monthBudgets = budgets.filter((b) => b.month === selectedMonth);
  const overallBudgetDoc = monthBudgets.find((b) => b.budgetType === 'overall');
  const categoryBudgetDocs = monthBudgets.filter((b) => b.budgetType !== 'overall');

  let overallBudget = {
    configured: false,
    monthlyLimit: null,
    actualSpent: totalSelectedExpenses,
    remainingBudget: null,
    overBudgetBy: 0,
    utilizationPercent: null,
    status: 'not_set',
  };

  if (overallBudgetDoc) {
    const limit = roundTwo(overallBudgetDoc.monthlyLimit);
    const remaining = roundTwo(Math.max(limit - totalSelectedExpenses, 0));
    const overBy = roundTwo(Math.max(totalSelectedExpenses - limit, 0));
    const utilization = limit > 0 ? roundTwo((totalSelectedExpenses / limit) * 100) : 0;
    let status = 'on_track';
    if (totalSelectedExpenses > limit) status = 'exceeded';
    else if (utilization === 100 && limit > 0) status = 'at_limit';
    else if (utilization >= 80) status = 'warning';

    overallBudget = {
      configured: true,
      monthlyLimit: limit,
      actualSpent: totalSelectedExpenses,
      remainingBudget: remaining,
      overBudgetBy: overBy,
      utilizationPercent: utilization,
      status,
    };
  }

  const categorySpendMap = {};
  expenseBreakdown.forEach((c) => {
    categorySpendMap[c.category.toLowerCase()] = c.amount;
  });

  const categoryBudgets = categoryBudgetDocs.map((b) => {
    const limit = roundTwo(b.monthlyLimit);
    const spent = roundTwo(categorySpendMap[(b.category || '').toLowerCase()] || 0);
    const remaining = roundTwo(Math.max(limit - spent, 0));
    const utilization = limit > 0 ? roundTwo((spent / limit) * 100) : 0;
    return {
      category: b.category,
      monthlyLimit: limit,
      actualSpent: spent,
      remainingBudget: remaining,
      utilizationPercent: utilization,
    };
  });

  totalTargetAmount = roundTwo(totalTargetAmount);
  totalSavedAmount = roundTwo(totalSavedAmount);
  const totalRemainingAmount = roundTwo(Math.max(totalTargetAmount - totalSavedAmount, 0));
  const overallCompletionPercent =
    totalTargetAmount > 0 ? roundTwo((totalSavedAmount / totalTargetAmount) * 100) : 0;

  return {
    month: selectedMonth,
    previousMonth,
    currency: 'INR',
    report: {
      totalIncome: currentSummary.income,
      totalExpenses: currentSummary.expenses,
      netCashFlow: currentSummary.netCashFlow,
      savingsContributions: currentSummary.savingsContributions,
      savingsRate: currentSummary.savingsRate,
      incomeCount: currentSummary.incomeCount,
      expenseCount: currentSummary.expenseCount,
    },
    comparison: {
      current: currentSummary,
      previous: previousSummary,
      deltas: {
        incomeChange: roundTwo(currentSummary.income - previousSummary.income),
        incomeChangePercent: calcPercentDelta(currentSummary.income, previousSummary.income),
        expenseChange: roundTwo(currentSummary.expenses - previousSummary.expenses),
        expenseChangePercent: calcPercentDelta(currentSummary.expenses, previousSummary.expenses),
        netCashFlowChange: roundTwo(currentSummary.netCashFlow - previousSummary.netCashFlow),
        savingsContributionsChange: roundTwo(
          currentSummary.savingsContributions - previousSummary.savingsContributions
        ),
      },
    },
    monthlyTrends,
    categoryBreakdown,
    expenseBreakdown,
    budgetSummary: {
      overallBudget,
      categoryBudgets,
    },
    savingsSummary: {
      totalGoalsCount: goals.length,
      activeGoalsCount,
      completedGoalsCount,
      totalTargetAmount,
      totalSavedAmount,
      totalRemainingAmount,
      overallCompletionPercent,
      selectedMonthContributionsAmount: currentSummary.savingsContributions,
      selectedMonthContributionsCount,
      goals: goalBreakdown,
    },
    monthTransactions: selectedMonthTransactions,
  };
};

// GET /api/analytics/summary?month=YYYY-MM
const getAnalyticsSummary = async (req, res) => {
  try {
    setNoCacheHeaders(res);

    const rawMonth = req.query?.month;
    const selectedMonth =
      typeof rawMonth === 'string' && rawMonth.trim()
        ? rawMonth.trim()
        : new Date().toISOString().slice(0, 7);

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth)) {
      return res.status(400).json({ message: 'Month must be in YYYY-MM format' });
    }

    const [expenses, budgets, goals] = await Promise.all([
      Expense.find({ userId: req.user._id }).sort({ date: -1, createdAt: -1 }).lean(),
      Budget.find({ userId: req.user._id, month: selectedMonth }).lean(),
      SavingsGoal.find({ userId: req.user._id }).lean(),
    ]);

    const summary = buildAnalyticsSummary({
      expenses,
      budgets,
      goals,
      selectedMonth,
      trendMonths: 6,
    });

    return res.status(200).json(summary);
  } catch (error) {
    console.error('Get analytics summary error:', error.message);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAnalyticsSummary,
  _helpers: {
    getPreviousMonth,
    resolveTransactionMonth,
    resolveContributionMonth,
    buildAnalyticsSummary,
  },
};
