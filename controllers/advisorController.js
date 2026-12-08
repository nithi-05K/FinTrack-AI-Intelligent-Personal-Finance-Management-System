const axios = require('axios');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');

const DEFAULT_MODEL = 'gemini-3.8-flash';
const DEFAULT_TIMEOUT_MS = 20000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const MAX_503_RETRIES = 2;
const DEFAULT_RETRY_BASE_DELAY_MS = 1000;

// In-memory per-user request timestamps and active lock to protect free-tier quota
const userRequestLog = new Map();
const inFlightUsers = new Set();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to set no-store cache headers
const setNoCacheHeaders = (res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
};

// Compute YYYY-MM string for the previous calendar month
const getPreviousMonth = (monthStr) => {
  const [yearStr, monthNumStr] = monthStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthNumStr);
  if (month === 1) {
    return `${year - 1}-12`;
  }
  return `${year}-${String(month - 1).padStart(2, '0')}`;
};

// Resolve transaction YYYY-MM from actual transaction date (fallback to createdAt)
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

// Round monetary or percentage figures consistently
const roundTwo = (value) => Number((Number(value) || 0).toFixed(2));

// Format currency in Indian Rupee locale (e.g., ₹55,200)
const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

// Enforce lightweight per-user rate limiting in memory
const checkUserRateLimit = (userId) => {
  const key = String(userId);
  const now = Date.now();
  const recent = (userRequestLog.get(key) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    userRequestLog.set(key, recent);
    return false;
  }
  recent.push(now);
  userRequestLog.set(key, recent);
  return true;
};

// Build deterministic financial snapshot from authenticated user's MongoDB records
const buildFinancialSnapshot = ({ expenses, budgets, goals, selectedMonth }) => {
  const previousMonth = getPreviousMonth(selectedMonth);

  const currentMonthTxs = [];
  const previousMonthTxs = [];

  for (const tx of expenses) {
    const txMonth = resolveTransactionMonth(tx);
    if (txMonth === selectedMonth) {
      currentMonthTxs.push(tx);
    } else if (txMonth === previousMonth) {
      previousMonthTxs.push(tx);
    }
  }

  // A. Income and Expenses (never count income as expense; savings contributions are stored in SavingsGoal)
  const currentIncomes = currentMonthTxs.filter((t) => t.type === 'income');
  const currentExpenses = currentMonthTxs.filter((t) => t.type === 'expense');
  const prevIncomes = previousMonthTxs.filter((t) => t.type === 'income');
  const prevExpenses = previousMonthTxs.filter((t) => t.type === 'expense');

  const totalMonthlyIncome = roundTwo(
    currentIncomes.reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
  );
  const totalMonthlyExpenses = roundTwo(
    currentExpenses.reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
  );
  const netCashFlow = roundTwo(totalMonthlyIncome - totalMonthlyExpenses);
  const savingsRate =
    totalMonthlyIncome > 0
      ? roundTwo((netCashFlow / totalMonthlyIncome) * 100)
      : 0;

  const previousMonthIncome = roundTwo(
    prevIncomes.reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
  );
  const previousMonthExpenses = roundTwo(
    prevExpenses.reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
  );
  const expenseChangeAmount = roundTwo(totalMonthlyExpenses - previousMonthExpenses);
  const expenseChangePercent =
    previousMonthExpenses > 0
      ? roundTwo((expenseChangeAmount / previousMonthExpenses) * 100)
      : null;

  // B. Spending Patterns
  const categoryTotals = {};
  for (const tx of currentExpenses) {
    const cat = (tx.category || 'Uncategorized').trim() || 'Uncategorized';
    if (!categoryTotals[cat]) {
      categoryTotals[cat] = { category: cat, amount: 0, count: 0 };
    }
    categoryTotals[cat].amount += Number(tx.amount) || 0;
    categoryTotals[cat].count += 1;
  }

  const categoryWiseExpenses = Object.values(categoryTotals)
    .map((entry) => ({
      category: entry.category,
      amount: roundTwo(entry.amount),
      count: entry.count,
      sharePercent:
        totalMonthlyExpenses > 0
          ? roundTwo((entry.amount / totalMonthlyExpenses) * 100)
          : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const highestSpendingCategory =
    categoryWiseExpenses.length > 0 ? categoryWiseExpenses[0] : null;
  const lowestSpendingCategory =
    categoryWiseExpenses.length > 0
      ? categoryWiseExpenses[categoryWiseExpenses.length - 1]
      : null;

  const frequentlyOccurringCategories = [...categoryWiseExpenses]
    .sort((a, b) => b.count - a.count || b.amount - a.amount)
    .slice(0, 5)
    .map(({ category, count, amount }) => ({ category, count, amount }));

  // C. Budget Analysis (for selectedMonth)
  const monthBudgets = budgets.filter((b) => b.month === selectedMonth);
  const overallBudgetDoc = monthBudgets.find((b) => b.budgetType === 'overall');
  const categoryBudgetDocs = monthBudgets.filter((b) => b.budgetType !== 'overall');

  let overallBudget = {
    configured: false,
    monthlyLimit: null,
    actualSpent: totalMonthlyExpenses,
    remainingBudget: null,
    overBudgetBy: 0,
    utilizationPercent: null,
    status: 'not_set',
  };

  if (overallBudgetDoc) {
    const limit = roundTwo(overallBudgetDoc.monthlyLimit);
    const remaining = roundTwo(Math.max(limit - totalMonthlyExpenses, 0));
    const overBy = roundTwo(Math.max(totalMonthlyExpenses - limit, 0));
    const utilization = limit > 0 ? roundTwo((totalMonthlyExpenses / limit) * 100) : 0;
    let status = 'on_track';
    if (totalMonthlyExpenses > limit) status = 'exceeded';
    else if (utilization === 100 && limit > 0) status = 'at_limit';
    else if (utilization >= 80) status = 'warning';

    overallBudget = {
      configured: true,
      monthlyLimit: limit,
      actualSpent: totalMonthlyExpenses,
      remainingBudget: remaining,
      overBudgetBy: overBy,
      utilizationPercent: utilization,
      status,
    };
  }

  const categorySpendLookup = {};
  categoryWiseExpenses.forEach((c) => {
    categorySpendLookup[c.category.toLowerCase()] = c.amount;
  });

  const categoryBudgets = categoryBudgetDocs.map((b) => {
    const limit = roundTwo(b.monthlyLimit);
    const spent = roundTwo(
      categorySpendLookup[(b.category || '').toLowerCase()] || 0
    );
    const remaining = roundTwo(Math.max(limit - spent, 0));
    const overBy = roundTwo(Math.max(spent - limit, 0));
    const utilization = limit > 0 ? roundTwo((spent / limit) * 100) : 0;
    let status = 'on_track';
    if (spent > limit) status = 'exceeded';
    else if (utilization === 100 && limit > 0) status = 'at_limit';
    else if (utilization >= 80) status = 'warning';

    return {
      category: b.category,
      monthlyLimit: limit,
      actualSpent: spent,
      remainingBudget: remaining,
      overBudgetBy: overBy,
      utilizationPercent: utilization,
      status,
    };
  });

  const budgetsReachingOrExceedingLimit = categoryBudgets
    .filter((b) => b.utilizationPercent >= 80 || b.actualSpent > b.monthlyLimit)
    .map((b) => ({
      category: b.category,
      utilizationPercent: b.utilizationPercent,
      status: b.status,
      overBudgetBy: b.overBudgetBy,
    }));

  // D. Savings Analysis
  const activeGoals = goals.filter((g) => g.status === 'active');
  const completedGoals = goals.filter((g) => g.status === 'completed');

  let totalTargetAmount = 0;
  let totalSavedAmount = 0;
  let totalContributionsCount = 0;
  let selectedMonthContributionsCount = 0;
  let selectedMonthContributionsAmount = 0;
  const distinctContributionMonths = new Set();

  const goalDetails = goals.map((g) => {
    const targetAmount = roundTwo(g.targetAmount);
    const currentAmount = roundTwo(g.currentAmount);
    const remainingAmount = roundTwo(Math.max(targetAmount - currentAmount, 0));
    const completionPercent =
      targetAmount > 0 ? roundTwo((currentAmount / targetAmount) * 100) : 0;

    totalTargetAmount += targetAmount;
    totalSavedAmount += currentAmount;

    const contributions = Array.isArray(g.contributions) ? g.contributions : [];
    totalContributionsCount += contributions.length;

    let goalMonthContributionsCount = 0;
    let goalMonthContributionsAmount = 0;

    for (const c of contributions) {
      const cDate = c.date ? new Date(c.date) : null;
      const cMonth =
        cDate && !Number.isNaN(cDate.getTime())
          ? cDate.toISOString().slice(0, 7)
          : null;
      if (cMonth) {
        distinctContributionMonths.add(cMonth);
        if (cMonth === selectedMonth) {
          selectedMonthContributionsCount += 1;
          selectedMonthContributionsAmount += Number(c.amount) || 0;
          goalMonthContributionsCount += 1;
          goalMonthContributionsAmount += Number(c.amount) || 0;
        }
      }
    }

    return {
      goalName: g.goalName,
      status: g.status,
      targetAmount,
      currentAmount,
      remainingAmount,
      completionPercent,
      targetDate: g.targetDate ? new Date(g.targetDate).toISOString().slice(0, 10) : null,
      contributionCount: contributions.length,
      selectedMonthContributionsCount: goalMonthContributionsCount,
      selectedMonthContributionsAmount: roundTwo(goalMonthContributionsAmount),
    };
  });

  totalTargetAmount = roundTwo(totalTargetAmount);
  totalSavedAmount = roundTwo(totalSavedAmount);
  const totalRemainingAmount = roundTwo(Math.max(totalTargetAmount - totalSavedAmount, 0));
  const overallCompletionPercent =
    totalTargetAmount > 0 ? roundTwo((totalSavedAmount / totalTargetAmount) * 100) : 0;

  const hasAnyTransactions =
    currentMonthTxs.length > 0 || previousMonthTxs.length > 0 || expenses.length > 0;
  const hasAnyBudgets = monthBudgets.length > 0;
  const hasAnyGoals = goals.length > 0;
  const hasData = hasAnyTransactions || hasAnyBudgets || hasAnyGoals;

  return {
    month: selectedMonth,
    previousMonth,
    currency: 'INR',
    hasData,
    dataAvailability: {
      selectedMonthTransactionCount: currentMonthTxs.length,
      selectedMonthIncomeCount: currentIncomes.length,
      selectedMonthExpenseCount: currentExpenses.length,
      previousMonthExpenseCount: prevExpenses.length,
      totalAllTimeTransactionCount: expenses.length,
      selectedMonthBudgetCount: monthBudgets.length,
      savingsGoalCount: goals.length,
    },
    incomeAndExpenses: {
      totalMonthlyIncome,
      totalMonthlyExpenses,
      netCashFlow,
      savingsRate,
      previousMonthIncome,
      previousMonthExpenses,
      expenseChangeAmount,
      expenseChangePercent,
    },
    spendingPatterns: {
      categoryWiseExpenses,
      highestSpendingCategory,
      lowestSpendingCategory,
      spendingDistribution: categoryWiseExpenses,
      frequentlyOccurringCategories,
    },
    budgetAnalysis: {
      overallBudget,
      categoryBudgets,
      budgetsReachingOrExceedingLimit,
    },
    savingsAnalysis: {
      totalGoalsCount: goals.length,
      activeGoalsCount: activeGoals.length,
      completedGoalsCount: completedGoals.length,
      totalTargetAmount,
      totalSavedAmount,
      totalRemainingAmount,
      overallCompletionPercent,
      totalContributionsCount,
      selectedMonthContributionsCount,
      selectedMonthContributionsAmount: roundTwo(selectedMonthContributionsAmount),
      activeContributionMonthsCount: distinctContributionMonths.size,
      goals: goalDetails,
    },
  };
};

// Build minimized anonymous prompt payload (no user identifiers, emails, or raw descriptions/notes)
const buildMinimizedPromptPayload = (snapshot) => {
  const incExp = snapshot.incomeAndExpenses;
  const overallBudget = snapshot.budgetAnalysis.overallBudget;
  return {
    month: snapshot.month,
    previousMonth: snapshot.previousMonth,
    currency: snapshot.currency,
    formattedSummary: {
      recordedMonthlyIncome:
        incExp.totalMonthlyIncome === 0
          ? 'No income recorded for this month.'
          : formatINR(incExp.totalMonthlyIncome),
      currentMonthExpenses: formatINR(incExp.totalMonthlyExpenses),
      previousMonthExpenses: formatINR(incExp.previousMonthExpenses),
      netCashFlow: formatINR(incExp.netCashFlow),
      expenseChangePercent:
        incExp.expenseChangePercent !== null
          ? `${incExp.expenseChangePercent}%`
          : 'N/A (₹0 previous month expenses)',
      overallBudgetUtilization: overallBudget.configured
        ? `${overallBudget.utilizationPercent}%`
        : 'Not Set',
      overallBudgetRemaining: overallBudget.configured
        ? formatINR(overallBudget.remainingBudget)
        : 'Not Set',
      savingsGoalProgress: `${snapshot.savingsAnalysis.overallCompletionPercent}%`,
    },
    dataAvailability: snapshot.dataAvailability,
    incomeAndExpenses: incExp,
    spendingPatterns: snapshot.spendingPatterns,
    budgetAnalysis: snapshot.budgetAnalysis,
    savingsAnalysis: snapshot.savingsAnalysis,
  };
};

// Strip markdown code fences if present and validate structured AI response
const validateAdvicePayload = (rawText) => {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response from Gemini API');
  }

  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    throw new Error('Gemini returned malformed JSON');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Gemini response must be a JSON object');
  }

  const normalizeOneLine = (val, fieldName) => {
    if (typeof val !== 'string' || !val.trim()) {
      throw new Error(`Missing or invalid string field '${fieldName}'`);
    }
    return val.replace(/\s+/g, ' ').trim();
  };

  return {
    spendingAlert: normalizeOneLine(parsed.spendingAlert, 'spendingAlert'),
    budgetStatus: normalizeOneLine(parsed.budgetStatus, 'budgetStatus'),
    personalizedTip: normalizeOneLine(parsed.personalizedTip, 'personalizedTip'),
  };
};

// Safely log Gemini API error diagnostics without exposing API keys, headers, prompts, or user data
const logGeminiFailure = (error, attempt, maxAttempts) => {
  const httpStatus = error.response?.status || error.code || 'UNKNOWN';
  const geminiStatus = error.response?.data?.error?.status || 'NONE';
  const rawMessage =
    error.response?.data?.error?.message || error.message || 'No error message provided';
  const safeMessage = String(rawMessage).replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED]');

  console.error(
    `Gemini API request failed (attempt ${attempt}/${maxAttempts}): HTTP Status=${httpStatus}, Gemini Status=${geminiStatus}, Message=${safeMessage}`
  );
};

// Check whether an error is a temporary Gemini HTTP 503 availability issue
const isServiceUnavailableError = (error) => {
  const status = error.response?.status;
  const apiStatus = error.response?.data?.error?.status || '';
  return status === 503 || apiStatus === 'UNAVAILABLE';
};

// Map Gemini API failures to clean HTTP responses without leaking API keys or internal stack details
const handleGeminiError = (res, error, model) => {
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return res.status(504).json({
      code: 'AI_TIMEOUT',
      message: 'The Gemini AI request timed out. Please try again in a moment.',
    });
  }

  const status = error.response?.status;
  const apiStatus = error.response?.data?.error?.status || '';
  const apiMessage = (error.response?.data?.error?.message || '').toLowerCase();

  if (status === 503 || apiStatus === 'UNAVAILABLE') {
    return res.status(503).json({
      code: 'AI_SERVICE_UNAVAILABLE',
      message:
        'Gemini AI service is temporarily unavailable due to high demand. Please wait a moment and try again.',
    });
  }

  if (
    status === 429 ||
    apiStatus === 'RESOURCE_EXHAUSTED' ||
    apiMessage.includes('quota') ||
    apiMessage.includes('rate limit')
  ) {
    return res.status(429).json({
      code: 'AI_RATE_LIMIT',
      message:
        'Gemini free-tier rate limit or quota has been reached. Please wait a moment and try again.',
    });
  }

  if (
    status === 401 ||
    status === 403 ||
    apiMessage.includes('api key') ||
    apiStatus === 'PERMISSION_DENIED' ||
    apiStatus === 'UNAUTHENTICATED'
  ) {
    return res.status(502).json({
      code: 'GEMINI_API_KEY_INVALID',
      message:
        'Gemini API authentication failed. Please check that GEMINI_API_KEY in backend .env is valid.',
    });
  }

  if (status === 404 || apiStatus === 'NOT_FOUND') {
    return res.status(502).json({
      code: 'AI_MODEL_NOT_FOUND',
      message: `Configured Gemini model '${model}' was not found on the Gemini API. Update AI_MODEL in backend .env if needed.`,
    });
  }

  if (!error.response) {
    return res.status(503).json({
      code: 'AI_NETWORK_ERROR',
      message: 'Unable to reach the Gemini API service right now. Please try again shortly.',
    });
  }

  return res.status(502).json({
    code: 'AI_PROVIDER_ERROR',
    message: 'Gemini AI could not process the analysis right now. Please try again shortly.',
  });
};

// POST /api/advisor/analyze
const analyzeSpending = async (req, res) => {
  const userKey = String(req.user._id);
  let lockAcquired = false;

  try {
    setNoCacheHeaders(res);

    // 1. Validate optional month (YYYY-MM)
    const rawMonth = req.body?.month;
    const selectedMonth =
      typeof rawMonth === 'string' && rawMonth.trim()
        ? rawMonth.trim()
        : new Date().toISOString().slice(0, 7);

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth)) {
      return res.status(400).json({ message: 'Month must be in YYYY-MM format' });
    }

    // 2. Prevent overlapping in-flight requests and enforce per-user rate limit
    if (inFlightUsers.has(userKey)) {
      return res.status(429).json({
        code: 'ADVISOR_IN_PROGRESS',
        message: 'An AI Advisor request is already in progress. Please wait for it to finish.',
      });
    }

    if (!checkUserRateLimit(req.user._id)) {
      return res.status(429).json({
        code: 'ADVISOR_COOLDOWN',
        message: 'Too many AI Advisor requests in a short time. Please wait a minute and try again.',
      });
    }

    inFlightUsers.add(userKey);
    lockAcquired = true;

    // 3. Query only the authenticated user's MongoDB records
    const [expenses, budgets, goals] = await Promise.all([
      Expense.find({ userId: req.user._id }).lean(),
      Budget.find({ userId: req.user._id, month: selectedMonth }).lean(),
      SavingsGoal.find({ userId: req.user._id }).lean(),
    ]);

    const financialSnapshot = buildFinancialSnapshot({
      expenses,
      budgets,
      goals,
      selectedMonth,
    });

    const disclaimer =
      'This AI-generated guidance is for informational personal budgeting support based solely on your recorded FinTrack AI data. It is not certified financial advice and does not guarantee financial outcomes.';

    // 4. Handle completely empty financial records gracefully without calling Gemini
    if (!financialSnapshot.hasData) {
      return res.status(200).json({
        month: selectedMonth,
        generatedAt: new Date().toISOString(),
        hasData: false,
        financialSnapshot,
        spendingAlert: `Current month (${selectedMonth}) expenses are ₹0 compared to ₹0 in ${financialSnapshot.previousMonth} (0% change).`,
        budgetStatus:
          'No income recorded for this month. Net cash flow is ₹0 and no monthly budgets are configured yet.',
        personalizedTip:
          'Add your income, expenses, or a monthly budget to receive personalized AI guidance.',
        disclaimer,
      });
    }

    // 5. Verify Gemini API key configuration (never expose key)
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    const model = (process.env.AI_MODEL || DEFAULT_MODEL).trim();

    if (!apiKey) {
      return res.status(503).json({
        code: 'GEMINI_API_KEY_MISSING',
        message:
          'Gemini AI Advisor is not configured. Add GEMINI_API_KEY (and optional AI_MODEL=gemini-3.8-flash) to the backend .env file.',
        financialSnapshot,
      });
    }

    // 6. Prepare minimized summary & call official Gemini Developer API
    const minimizedSummary = buildMinimizedPromptPayload(financialSnapshot);

    const systemInstruction = [
      'You are the Personal Spending Advisor inside FinTrack AI.',
      'Analyze ONLY the provided JSON financial summary (all amounts are in INR).',
      'Formatting & Accuracy Rules:',
      '- Never invent numbers, categories, budgets, or goals not present in the input.',
      '- Format every currency value in Indian Rupee format using ₹ and Indian commas (e.g., ₹55,200), matching formattedSummary.',
      '- Format every percentage with its exact numeric value (e.g., 513.33%, 184%, 50%) — never round percentages or use vague words like "huge" or "over 500%".',
      '- Keep each field concise (1–2 short sentences max).',
      '- Do not assume the user has no real-world income if recorded monthly income is ₹0.',
      '- Do not claim to be a certified financial advisor or guarantee financial outcomes.',
      '- Return valid JSON with EXACTLY these 3 keys:',
      '  "spendingAlert": state current month expenses (₹...), compare with previous month expenses (₹...), and state the exact percentage change (e.g., 513.33% higher/lower, or note ₹0 recorded in previous month if N/A),',
      '  "budgetStatus": state recorded monthly income (or say "No income recorded for this month." if ₹0), explain how recorded income and expenses affect net cash flow (₹...), and state exact overall/category budget utilization (%),',
      '  "personalizedTip": give one practical 1–2 line action tip tied to their actual spending, budget, or savings goal progress (%).',
    ].join('\n');

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const timeoutMs = Number(process.env.AI_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;
    const retryBaseDelayMs =
      process.env.AI_RETRY_BASE_DELAY_MS !== undefined
        ? Math.max(0, Number(process.env.AI_RETRY_BASE_DELAY_MS) || 0)
        : DEFAULT_RETRY_BASE_DELAY_MS;
    const maxAttempts = MAX_503_RETRIES + 1;

    const requestBody = {
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Analyze this anonymized monthly personal finance summary and return the 3-field JSON object:\n${JSON.stringify(
                minimizedSummary
              )}`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 550,
        responseMimeType: 'application/json',
      },
    };

    const requestConfig = {
      timeout: timeoutMs,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
    };

    let geminiResponse;
    let lastGeminiErr = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        geminiResponse = await axios.post(endpoint, requestBody, requestConfig);
        lastGeminiErr = null;
        break;
      } catch (geminiErr) {
        lastGeminiErr = geminiErr;
        logGeminiFailure(geminiErr, attempt, maxAttempts);

        if (isServiceUnavailableError(geminiErr) && attempt < maxAttempts) {
          const backoffMs = retryBaseDelayMs * Math.pow(2, attempt - 1);
          if (backoffMs > 0) {
            await sleep(backoffMs);
          }
          continue;
        }
        break;
      }
    }

    if (lastGeminiErr) {
      return handleGeminiError(res, lastGeminiErr, model);
    }

    // 7. Extract and strictly validate AI output
    const candidateText =
      geminiResponse.data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('') || '';

    let validatedAdvice;
    try {
      validatedAdvice = validateAdvicePayload(candidateText);
    } catch (validationErr) {
      console.error('Gemini response validation failed:', validationErr.message);
      return res.status(502).json({
        code: 'AI_INVALID_RESPONSE',
        message: 'Received an unexpected response format from Gemini AI. Please try again.',
      });
    }

    return res.status(200).json({
      month: selectedMonth,
      generatedAt: new Date().toISOString(),
      model,
      hasData: true,
      financialSnapshot,
      ...validatedAdvice,
      disclaimer,
    });
  } catch (error) {
    console.error('Advisor analyze error:', error.message);
    return res.status(500).json({
      code: 'ADVISOR_SERVER_ERROR',
      message: 'Failed to generate financial advice.',
    });
  } finally {
    if (lockAcquired) {
      inFlightUsers.delete(userKey);
    }
  }
};

module.exports = {
  analyzeSpending,
  _helpers: {
    getPreviousMonth,
    resolveTransactionMonth,
    buildFinancialSnapshot,
    buildMinimizedPromptPayload,
    validateAdvicePayload,
    checkUserRateLimit,
    logGeminiFailure,
    isServiceUnavailableError,
    userRequestLog,
    inFlightUsers,
  },
};
