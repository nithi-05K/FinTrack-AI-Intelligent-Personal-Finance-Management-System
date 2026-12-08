import React from "react";
import {
  FiHome,
  FiList,
  FiPieChart,
  FiTarget,
  FiBarChart2,
  FiFileText,
  FiSettings,
  FiTrendingUp,
  FiX,
  FiLogOut,
  FiShield,
} from "react-icons/fi";
import { FaRobot } from "react-icons/fa";

const navigationItems = [
  { id: "dashboard", label: "Dashboard", icon: FiHome },
  { id: "transactions", label: "Transactions", icon: FiList },
  { id: "budgets", label: "Budgets", icon: FiPieChart },
  { id: "savings", label: "Savings Goals", icon: FiTarget },
  { id: "analytics", label: "Analytics", icon: FiBarChart2 },
  { id: "reports", label: "Reports", icon: FiFileText },
  { id: "settings", label: "Settings", icon: FiSettings },
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  transactionCount = 0,
  user = null,
  onLogout,
  onOpenAdvisor,
  isAdvisorOpen = false,
}) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <FiTrendingUp className="text-xl text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight text-white">FinTrack</span>
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 rounded-md border border-emerald-500/30">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Intelligent Finance</p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Menu
          </div>

          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-400 shadow-sm border border-emerald-500/30 font-semibold"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`text-lg ${
                      isActive ? "text-emerald-400" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.id === "transactions" && transactionCount > 0 && (
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                      isActive
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {transactionCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Compact AI Spending Advisor Trigger */}
        <div className="px-4 pb-3 flex items-center justify-end">
          <button
            type="button"
            onClick={() => {
              if (onOpenAdvisor) onOpenAdvisor();
              setIsOpen(false);
            }}
            title="AI Spending Advisor"
            aria-label="AI Spending Advisor"
            className={`w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center shadow-md shadow-emerald-500/25 hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/40 transition-all ${
              isAdvisorOpen
                ? "ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-900"
                : ""
            }`}
          >
            <FaRobot className="text-base" />
          </button>
        </div>

        {/* User Account & Session Profile Card */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 space-y-2">
          {user ? (
            <div className="p-2.5 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-sm">
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{user.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={onLogout}
                title="Log out of FinTrack AI"
                className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-700/80 transition-colors flex-shrink-0"
              >
                <FiLogOut className="text-sm" />
              </button>
            </div>
          ) : (
            <div className="p-2.5 rounded-2xl bg-slate-800/50 border border-slate-700/60 text-center">
              <span className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
                <FiShield className="text-emerald-400" /> Secure Tenant
              </span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
