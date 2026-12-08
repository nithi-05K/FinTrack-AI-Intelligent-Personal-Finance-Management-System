import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Format number to INR currency
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(num);
};

// Format date for display with legacy fallbacks
export const formatDateDisplay = (dateString, createdAt) => {
  if (dateString && dateString.trim()) {
    try {
      const parts = dateString.split("-");
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const d = new Date(year, month, day);
        return d.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
      const d = new Date(dateString);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
    } catch (e) {
      // Fallback below
    }
  }

  if (createdAt) {
    try {
      const d = new Date(createdAt);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
    } catch (e) {
      // Fallback below
    }
  }

  return "—";
};

// Generate and trigger download of CSV
export const exportTransactionsToCSV = (transactions) => {
  if (!transactions || transactions.length === 0) {
    alert("No transactions available to export.");
    return false;
  }

  const headers = [
    "ID",
    "Title",
    "Type",
    "Amount (INR)",
    "Category",
    "Date",
    "Payment Method",
    "Description",
    "Created At",
  ];

  const escapeCSV = (field) => {
    if (field === null || field === undefined) return '""';
    const stringField = String(field);
    return `"${stringField.replace(/"/g, '""')}"`;
  };

  const rows = transactions.map((t) => [
    escapeCSV(t._id || ""),
    escapeCSV(t.title || ""),
    escapeCSV(t.type || ""),
    escapeCSV(t.amount || 0),
    escapeCSV(t.category || "Uncategorized"),
    escapeCSV(t.date || (t.createdAt ? t.createdAt.split("T")[0] : "—")),
    escapeCSV(t.paymentMethod || "—"),
    escapeCSV(t.description || "—"),
    escapeCSV(t.createdAt ? new Date(t.createdAt).toLocaleString("en-IN") : "—"),
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  const dateStr = new Date().toISOString().split("T")[0];
  link.setAttribute("download", `FinTrack_Transactions_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
};

// Format INR for PDF tables (standard PDF fonts do not include the ₹ glyph)
const formatINRForPDF = (amount) => {
  const num = Number(amount) || 0;
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(Math.abs(num));
  return `${num < 0 ? "-" : ""}INR ${formatted}`;
};

// Export structured Monthly Financial Report as CSV
export const exportMonthlyReportToCSV = (data) => {
  if (!data || !data.report) return false;

  const escapeCSV = (field) => {
    if (field === null || field === undefined) return '""';
    return `"${String(field).replace(/"/g, '""')}"`;
  };

  const r = data.report;
  const prev = data.comparison?.previous || {};
  const deltas = data.comparison?.deltas || {};
  const overallBudget = data.budgetSummary?.overallBudget || {};

  const lines = [
    ["FinTrack AI Monthly Financial Report", data.month].map(escapeCSV).join(","),
    ["Generated At", new Date().toLocaleString("en-IN")].map(escapeCSV).join(","),
    "",
    ["SUMMARY METRIC", "CURRENT MONTH", "PREVIOUS MONTH", "CHANGE"].map(escapeCSV).join(","),
    ["Total Income (INR)", r.totalIncome, prev.income ?? 0, deltas.incomeChange ?? 0].map(escapeCSV).join(","),
    ["Total Expenses (INR)", r.totalExpenses, prev.expenses ?? 0, deltas.expenseChange ?? 0].map(escapeCSV).join(","),
    ["Net Cash Flow (INR)", r.netCashFlow, prev.netCashFlow ?? 0, deltas.netCashFlowChange ?? 0].map(escapeCSV).join(","),
    ["Savings Goal Contributions (INR)", r.savingsContributions, prev.savingsContributions ?? 0, deltas.savingsContributionsChange ?? 0].map(escapeCSV).join(","),
    ["Savings Rate (%)", r.savingsRate, prev.savingsRate ?? 0, ""].map(escapeCSV).join(","),
    ["Overall Budget Limit (INR)", overallBudget.configured ? overallBudget.monthlyLimit : "Not Set", "", ""].map(escapeCSV).join(","),
    "",
    ["CATEGORY BREAKDOWN", "ENTRIES", "INCOME (INR)", "EXPENSES (INR)", "NET IMPACT (INR)", "EXPENSE SHARE (%)"].map(escapeCSV).join(","),
    ...(data.categoryBreakdown || []).map((c) =>
      [c.category, c.count, c.income, c.expenses, c.netImpact, c.expenseSharePercent].map(escapeCSV).join(",")
    ),
    "",
    ["SAVINGS GOALS", "STATUS", "TARGET (INR)", "SAVED (INR)", "REMAINING (INR)", "COMPLETION (%)", "MONTH CONTRIBUTIONS (INR)"].map(escapeCSV).join(","),
    ...(data.savingsSummary?.goals || []).map((g) =>
      [g.goalName, g.status, g.targetAmount, g.currentAmount, g.remainingAmount, g.completionPercent, g.selectedMonthContributionsAmount].map(escapeCSV).join(",")
    ),
    "",
    ["MONTH TRANSACTIONS", "TITLE", "TYPE", "CATEGORY", "PAYMENT METHOD", "AMOUNT (INR)"].map(escapeCSV).join(","),
    ...(data.monthTransactions || []).map((t) =>
      [t.date, t.title, t.type, t.category, t.paymentMethod, t.amount].map(escapeCSV).join(",")
    ),
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `FinTrack_Monthly_Report_${data.month}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};

// Export structured Monthly Financial Report as PDF
export const exportMonthlyReportToPDF = (data) => {
  if (!data || !data.report) return false;

  const doc = new jsPDF();
  const r = data.report;
  const prev = data.comparison?.previous || {};
  const deltas = data.comparison?.deltas || {};
  const overallBudget = data.budgetSummary?.overallBudget || {};

  // Title Header
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(`FinTrack AI — Monthly Financial Report (${data.month})`, 14, 18);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${new Date().toLocaleString("en-IN")} | Currency: INR`, 14, 24);

  // 1. Monthly Summary & Comparison Table
  autoTable(doc, {
    startY: 30,
    head: [["Metric", `Current (${data.month})`, `Previous (${data.previousMonth})`, "Change"]],
    body: [
      [
        "Total Income",
        formatINRForPDF(r.totalIncome),
        formatINRForPDF(prev.income || 0),
        deltas.incomeChangePercent !== null && deltas.incomeChangePercent !== undefined
          ? `${formatINRForPDF(deltas.incomeChange)} (${deltas.incomeChangePercent}%)`
          : formatINRForPDF(deltas.incomeChange || 0),
      ],
      [
        "Total Expenses",
        formatINRForPDF(r.totalExpenses),
        formatINRForPDF(prev.expenses || 0),
        deltas.expenseChangePercent !== null && deltas.expenseChangePercent !== undefined
          ? `${formatINRForPDF(deltas.expenseChange)} (${deltas.expenseChangePercent}%)`
          : formatINRForPDF(deltas.expenseChange || 0),
      ],
      [
        "Net Cash Flow",
        formatINRForPDF(r.netCashFlow),
        formatINRForPDF(prev.netCashFlow || 0),
        formatINRForPDF(deltas.netCashFlowChange || 0),
      ],
      [
        "Savings Goal Contributions",
        formatINRForPDF(r.savingsContributions),
        formatINRForPDF(prev.savingsContributions || 0),
        formatINRForPDF(deltas.savingsContributionsChange || 0),
      ],
      [
        "Overall Budget",
        overallBudget.configured
          ? `${formatINRForPDF(overallBudget.monthlyLimit)} (${overallBudget.utilizationPercent}% used)`
          : "Not Set",
        "—",
        overallBudget.configured
          ? `Remaining: ${formatINRForPDF(overallBudget.remainingBudget)}`
          : "—",
      ],
    ],
    theme: "striped",
    headStyles: { fillColor: [16, 185, 129] },
    styles: { fontSize: 9 },
  });

  // 2. Category Breakdown Table
  const catRows = (data.categoryBreakdown || []).map((c) => [
    c.category,
    String(c.count),
    formatINRForPDF(c.income),
    formatINRForPDF(c.expenses),
    formatINRForPDF(c.netImpact),
    `${c.expenseSharePercent}%`,
  ]);

  autoTable(doc, {
    startY: (doc.lastAutoTable?.finalY || 90) + 8,
    head: [["Category", "Entries", "Income", "Expenses", "Net Impact", "Expense Share"]],
    body: catRows.length ? catRows : [["No category records for this month", "—", "—", "—", "—", "—"]],
    theme: "grid",
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 8.5 },
  });

  // 3. Savings Goals Summary Table
  const goalRows = (data.savingsSummary?.goals || []).map((g) => [
    g.goalName,
    g.status,
    formatINRForPDF(g.targetAmount),
    formatINRForPDF(g.currentAmount),
    `${g.completionPercent}%`,
    formatINRForPDF(g.selectedMonthContributionsAmount),
  ]);

  if (goalRows.length > 0) {
    autoTable(doc, {
      startY: (doc.lastAutoTable?.finalY || 140) + 8,
      head: [["Savings Goal", "Status", "Target", "Saved", "Progress", `${data.month} Contributions`]],
      body: goalRows,
      theme: "grid",
      headStyles: { fillColor: [13, 148, 136] },
      styles: { fontSize: 8.5 },
    });
  }

  // 4. Month Transactions Table
  const txRows = (data.monthTransactions || []).map((t) => [
    t.date || "—",
    t.title || "—",
    t.type,
    t.category,
    t.paymentMethod,
    formatINRForPDF(t.amount),
  ]);

  if (txRows.length > 0) {
    autoTable(doc, {
      startY: (doc.lastAutoTable?.finalY || 180) + 8,
      head: [["Date", "Title", "Type", "Category", "Method", "Amount"]],
      body: txRows,
      theme: "striped",
      headStyles: { fillColor: [51, 65, 85] },
      styles: { fontSize: 8 },
    });
  }

  doc.save(`FinTrack_Monthly_Report_${data.month}.pdf`);
  return true;
};

