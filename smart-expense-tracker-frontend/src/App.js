import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import { expenseApi, authApi } from "./services/api";
import { exportTransactionsToCSV } from "./utils/formatters";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import SummaryCards from "./components/SummaryCards";
import Charts from "./components/Charts";
import TransactionList from "./components/TransactionList";
import TransactionModal from "./components/TransactionModal";
import TransactionDetailsModal from "./components/TransactionDetailsModal";
import BudgetsView from "./components/BudgetsView";
import SavingsView from "./components/SavingsView";
import AnalyticsView from "./components/AnalyticsView";
import ReportsView from "./components/ReportsView";
import SettingsView from "./components/SettingsView";
import AdvisorView from "./components/AdvisorView";
import AuthModal from "./components/AuthModal";
import {
  FiPlus,
  FiArrowUpRight,
  FiArrowDownLeft,
  FiAlertTriangle,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiShield,
} from "react-icons/fi";

function App() {
  // Authentication & Session State
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  // Transaction & Dashboard State
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modal States
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState(null);
  const [modalInitialType, setModalInitialType] = useState("expense");

  // Details Modal
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Slide-out AI Spending Advisor Panel
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Fetch Transactions for Authenticated User
  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await expenseApi.getAll();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Backend fetch error:", err);
      if (err.response?.status === 401) {
        // Session expired
        setUser(null);
        setTransactions([]);
      } else {
        setError(
          "Could not connect to the backend server. Please verify your backend server is running on port 5000."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Verify Active Session on Mount via HttpOnly Cookie
  useEffect(() => {
    const checkSession = async () => {
      try {
        setAuthLoading(true);
        const data = await authApi.getMe();
        if (data?.user) {
          setUser(data.user);
          await fetchTransactions();
        }
      } catch (err) {
        // Not logged in or expired cookie
        setUser(null);
        setTransactions([]);
      } finally {
        setAuthLoading(false);
      }
    };

    checkSession();
  }, [fetchTransactions]);

  // Auth: Login Handler
  const handleLogin = async (credentials) => {
    try {
      setAuthSubmitting(true);
      setAuthError("");
      const data = await authApi.login(credentials);
      setUser(data.user);
      showToast(`Welcome back, ${data.user.name}!`, "success");
      await fetchTransactions();
    } catch (err) {
      console.error("Login error:", err);
      const msg = err.response?.data?.message || err.message || "Failed to sign in.";
      setAuthError(msg);
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Auth: Register Handler
  const handleRegister = async (userData) => {
    try {
      setAuthSubmitting(true);
      setAuthError("");
      const data = await authApi.register(userData);
      setUser(data.user);
      showToast(`Account created! Welcome to FinTrack AI, ${data.user.name}!`, "success");
      await fetchTransactions();
    } catch (err) {
      console.error("Registration error:", err);
      const msg = err.response?.data?.message || err.message || "Failed to create account.";
      setAuthError(msg);
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Auth: Logout Handler with In-Memory Purge
  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      // In-Memory Purge: completely clear user session and financial data
      setUser(null);
      setTransactions([]);
      setIsAddEditModalOpen(false);
      setIsDetailsModalOpen(false);
      setIsAdvisorOpen(false);
      setActiveTab("dashboard");
      showToast("Logged out successfully.", "success");
    }
  };

  // Handle Add / Edit Submission
  const handleSaveTransaction = async (formData) => {
    try {
      if (formData.id) {
        // Edit existing transaction -> PUT /api/expenses/:id
        await expenseApi.update(formData.id, formData);
        showToast("Transaction updated successfully in MongoDB Atlas!", "success");
      } else {
        // Create new transaction -> POST /api/expenses/add
        await expenseApi.create(formData);
        showToast("New transaction added successfully to MongoDB Atlas!", "success");
      }
      await fetchTransactions();
    } catch (err) {
      console.error("Save transaction error:", err);
      const msg = err.response?.data?.message || err.message || "Failed to save transaction";
      showToast(msg, "error");
      throw err;
    }
  };

  // Handle Delete
  const handleDeleteTransaction = async (id) => {
    try {
      await expenseApi.delete(id);
      showToast("Transaction deleted successfully from MongoDB!", "success");
      await fetchTransactions();
    } catch (err) {
      console.error("Delete transaction error:", err);
      const msg = err.response?.data?.message || err.message || "Failed to delete transaction";
      showToast(msg, "error");
    }
  };

  // Open modal for creating with specific type
  const openAddModal = (type = "expense") => {
    setTransactionToEdit(null);
    setModalInitialType(type);
    setIsAddEditModalOpen(true);
  };

  // Open modal for editing
  const openEditModal = (transaction) => {
    setTransactionToEdit(transaction);
    setModalInitialType(transaction.type || "expense");
    setIsAddEditModalOpen(true);
  };

  // Open details inspection
  const openDetailsModal = (transaction) => {
    setSelectedTransaction(transaction);
    setIsDetailsModalOpen(true);
  };

  // Export CSV
  const handleExportCSV = () => {
    exportTransactionsToCSV(transactions);
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case "dashboard":
        return "Dashboard Overview";
      case "transactions":
        return "Transaction Management";
      case "budgets":
        return "Monthly Budgets";
      case "savings":
        return "Savings Goals";
      case "analytics":
        return "Financial Analytics";
      case "reports":
        return "Reports & Statements";
      case "settings":
        return "System Settings";
      default:
        return "Dashboard";
    }
  };

  // Loading Screen during Session Verification
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-white text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-4 animate-pulse">
          <FiShield className="text-2xl text-slate-950" />
        </div>
        <h2 className="text-lg font-bold tracking-tight">FinTrack AI</h2>
        <p className="text-xs text-slate-400 mt-1">Verifying your session...</p>
      </div>
    );
  }

  // Unauthenticated View: Render Auth Screen
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950">
        <AuthModal
          onLogin={handleLogin}
          onRegister={handleRegister}
          loading={authSubmitting}
          error={authError}
        />
      </div>
    );
  }

  // Authenticated Dashboard View
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row text-slate-800 dark:text-slate-100">
      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 animate-bounce duration-300">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs font-bold ${
              toast.type === "success"
                ? "bg-emerald-600 text-white border-emerald-500 shadow-emerald-600/20"
                : "bg-rose-600 text-white border-rose-500 shadow-rose-600/20"
            }`}
          >
            {toast.type === "success" ? (
              <FiCheckCircle className="text-base" />
            ) : (
              <FiXCircle className="text-base" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        transactionCount={transactions.length}
        user={user}
        onLogout={handleLogout}
        onOpenAdvisor={() => setIsAdvisorOpen(true)}
        isAdvisorOpen={isAdvisorOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Navbar */}
        <Navbar
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onOpenAddModal={openAddModal}
          onExportCSV={handleExportCSV}
          onRefresh={fetchTransactions}
          loading={loading}
          activeTabTitle={getPageTitle()}
          user={user}
          onLogout={handleLogout}
        />

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Connection Error Banner */}
          {error && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <FiAlertTriangle className="text-lg text-amber-600 flex-shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={fetchTransactions}
                disabled={loading}
                className="px-3 py-1.5 rounded-xl font-bold bg-amber-600 text-white hover:bg-amber-500 transition-colors flex items-center gap-1.5 flex-shrink-0"
              >
                <FiRefreshCw className={loading ? "animate-spin" : ""} />
                <span>Retry Now</span>
              </button>
            </div>
          )}

          {/* TAB: DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Welcome Action Banner */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                      Welcome, {user.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl">
                      Track your money, manage your budget, and reach your financial goals.
                    </p>
                  </div>

                  {/* Dual Quick Add Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => openAddModal("income")}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5"
                    >
                      <FiArrowUpRight className="text-sm" />
                      <span>Add Income</span>
                    </button>
                    <button
                      onClick={() => openAddModal("expense")}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-600/30 transition-all flex items-center gap-1.5"
                    >
                      <FiArrowDownLeft className="text-sm" />
                      <span>Add Expense</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Summary Cards */}
              <SummaryCards transactions={transactions} />

              {/* Financial Charts & Visual Breakdown */}
              <Charts transactions={transactions} />

              {/* Recent Transactions Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      Recent Transactions
                    </h3>
                    <p className="text-xs text-slate-500">
                      Private records synchronized with MongoDB
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("transactions")}
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    View All Transactions ({transactions.length}) →
                  </button>
                </div>

                <TransactionList
                  transactions={transactions.slice(0, 5)}
                  totalCount={transactions.length}
                  onEditTransaction={openEditModal}
                  onDeleteTransaction={handleDeleteTransaction}
                  onViewTransaction={openDetailsModal}
                  onOpenAddModal={openAddModal}
                  loading={loading}
                />
              </div>
            </div>
          )}

          {/* TAB: TRANSACTIONS (Full View) */}
          {activeTab === "transactions" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    All Transactions
                  </h2>
                  <p className="text-xs text-slate-500">
                    Search, filter, sort, edit, and export your personal financial history
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAddModal("income")}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 flex items-center gap-1"
                  >
                    <FiPlus /> Income
                  </button>
                  <button
                    onClick={() => openAddModal("expense")}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 flex items-center gap-1"
                  >
                    <FiPlus /> Expense
                  </button>
                </div>
              </div>

              <TransactionList
                transactions={transactions}
                onEditTransaction={openEditModal}
                onDeleteTransaction={handleDeleteTransaction}
                onViewTransaction={openDetailsModal}
                onOpenAddModal={openAddModal}
                loading={loading}
              />
            </div>
          )}

          {/* TAB: BUDGETS */}
          {activeTab === "budgets" && <BudgetsView transactions={transactions} />}

          {/* TAB: SAVINGS GOALS */}
          {activeTab === "savings" && <SavingsView transactions={transactions} />}

          {/* TAB: ANALYTICS */}
          {activeTab === "analytics" && <AnalyticsView transactions={transactions} />}

          {/* TAB: REPORTS */}
          {activeTab === "reports" && <ReportsView transactions={transactions} />}

          {/* TAB: SETTINGS */}
          {activeTab === "settings" && (
            <SettingsView onRefresh={fetchTransactions} user={user} onLogout={handleLogout} />
          )}
        </main>
      </div>

      {/* Add / Edit Transaction Modal */}
      <TransactionModal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        onSubmit={handleSaveTransaction}
        transactionToEdit={transactionToEdit}
        initialType={modalInitialType}
      />

      {/* Details Inspection Modal */}
      <TransactionDetailsModal
        transaction={selectedTransaction}
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        onEdit={openEditModal}
        onDelete={handleDeleteTransaction}
      />

      {/* Slide-out AI Spending Advisor Panel */}
      <AdvisorView
        isOpen={isAdvisorOpen}
        onClose={() => setIsAdvisorOpen(false)}
      />
    </div>
  );
}

export default App;
