import React, { useState, useEffect } from "react";
import {
  FiSettings,
  FiCheckCircle,
  FiRefreshCw,
  FiLayers,
  FiShield,
  FiLogOut,
  FiUser,
} from "react-icons/fi";
import { authApi, expenseApi } from "../services/api";

export default function SettingsView({ onRefresh, user = null, onLogout }) {
  const [profile, setProfile] = useState(user);
  const [statusMessage, setStatusMessage] = useState("");
  const [testing, setTesting] = useState(false);

  // Load fresh account details separately for the currently authenticated user
  useEffect(() => {
    let isMounted = true;
    setProfile(user);

    const loadProfile = async () => {
      try {
        const data = await authApi.getMe();
        if (isMounted && data?.user) {
          setProfile(data.user);
        }
      } catch (err) {
        if (isMounted) {
          setProfile(user);
        }
      }
    };

    if (user) {
      loadProfile();
    }

    return () => {
      isMounted = false;
    };
  }, [user]);

  const testConnection = async () => {
    try {
      setTesting(true);
      setStatusMessage("Checking service connection...");
      await expenseApi.getAll();
      if (onRefresh) onRefresh();
      setStatusMessage("Your FinTrack AI connection is active and synchronized.");
    } catch (err) {
      if (err.response?.status === 401) {
        setStatusMessage("Session expired. Please log in again.");
      } else {
        setStatusMessage("Unable to reach the service right now. Please try again.");
      }
    } finally {
      setTesting(false);
      setTimeout(() => setStatusMessage(""), 5000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FiSettings className="text-emerald-500" />
          <span>Account Settings</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your profile, session security, and service status
        </p>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <FiCheckCircle className="text-base flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Account Profile Card */}
      {profile && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-bold text-sm flex items-center justify-center shadow-md">
                {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {profile.name}
                </h3>
                <p className="text-xs text-slate-400">{profile.email}</p>
              </div>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-1.5"
              >
                <FiLogOut />
                <span>Log Out</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <span className="text-slate-400 block mb-1">Account Holder</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <FiUser className="text-emerald-500" />
                <span>{profile.name}</span>
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <span className="text-slate-400 block mb-1">Session Security</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <FiShield /> Encrypted Session Protection
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Service & Sync Status */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FiShield className="text-lg" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Workspace Security &amp; Sync
              </h3>
              <p className="text-xs text-slate-400">
                Your financial data is isolated to your account and synced automatically
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={testConnection}
            disabled={testing}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors flex items-center justify-center gap-1.5 self-start sm:self-auto"
          >
            <FiRefreshCw className={testing ? "animate-spin" : ""} />
            <span>Check Sync</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-1">Data Isolation</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Private User-Scoped Ledger
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-1">Security Status</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Active &amp; Protected
            </span>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FiLayers className="text-emerald-500" />
          <span>FinTrack AI • Personal Finance Management System</span>
        </div>
        <span className="font-semibold">FinTrack AI</span>
      </div>
    </div>
  );
}
