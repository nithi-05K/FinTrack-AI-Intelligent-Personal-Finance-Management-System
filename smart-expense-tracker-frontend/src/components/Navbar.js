import React from "react";
import {
  FiMenu,
  FiPlus,
  FiDownload,
  FiRefreshCw,
  FiCalendar,
  FiLogOut,
} from "react-icons/fi";

export default function Navbar({
  onOpenSidebar,
  onOpenAddModal,
  onExportCSV,
  onRefresh,
  loading = false,
  activeTabTitle = "Dashboard",
  user = null,
  onLogout,
}) {
  // Formatted current date
  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile menu button & page title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSidebar}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden transition-colors"
            aria-label="Open sidebar"
          >
            <FiMenu className="text-xl" />
          </button>

          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white capitalize">
              {activeTabTitle}
            </h1>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <FiCalendar className="text-slate-400" />
              <span>{todayFormatted}</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={loading}
            title="Refresh transactions"
            className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <FiRefreshCw className={`text-sm ${loading ? "animate-spin text-emerald-500" : ""}`} />
            <span className="hidden md:inline">Refresh</span>
          </button>

          {/* Export CSV Button */}
          <button
            onClick={onExportCSV}
            title="Export transactions to CSV"
            className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <FiDownload className="text-sm text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Add Transaction Primary Button */}
          <button
            onClick={() => onOpenAddModal()}
            className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <FiPlus className="text-base" />
            <span>Add Transaction</span>
          </button>

          {/* User Quick Pill (Desktop) */}
          {user && (
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center shadow-sm">
                {user.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <button
                onClick={onLogout}
                title="Log out"
                className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <FiLogOut className="text-sm" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
