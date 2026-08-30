import React, { useState } from 'react';
import {
  Moon,
  Sun,
  Database,
  Sparkles,
  Loader2,
  Bell,
  Layers,
  ChevronDown,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export function Navbar({ onSeedComplete, onNavigateToNotifications, alertCount = 0 }) {
  const { theme, toggleTheme, isDark } = useTheme();
  const { user, switchRole } = useAuth();
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedSuccessMessage, setSeedSuccessMessage] = useState(null);

  const handleSeedData = async () => {
    try {
      setIsSeeding(true);
      const res = await api.loadSampleDataset();
      setSeedSuccessMessage('150 students loaded & analyzed!');
      setTimeout(() => setSeedSuccessMessage(null), 4000);
      if (onSeedComplete) onSeedComplete();
    } catch (error) {
      console.error('Seed error:', error);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Title & Institutional Banner */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            🏛️ TSEC Bandra
          </span>
          <span className="text-xs text-slate-400 hidden sm:inline">|</span>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 hidden sm:inline">
            Academic Welfare & Early Retention System
          </span>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3">
        {/* Seed Sample Dataset 1-Click Button */}
        <button
          onClick={handleSeedData}
          disabled={isSeeding}
          className="relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-xs hover:shadow-md transition-all cursor-pointer disabled:opacity-70"
          title="Instantly generate 150 realistic students with backlogs, 6-mo attendance, test marks, and fee records"
        >
          {isSeeding ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Generating TSEC Data...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load Sample TSEC Dataset</span>
            </>
          )}
        </button>

        {seedSuccessMessage && (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 animate-in fade-in">
            ✓ {seedSuccessMessage}
          </span>
        )}

        {/* Role Switcher Pill */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
          <button
            onClick={() => switchRole('Admin')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              user?.role === 'Admin'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Admin View
          </button>
          <button
            onClick={() => switchRole('Mentor')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              user?.role === 'Mentor'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Mentor View
          </button>
        </div>

        {/* Notifications Quick Access */}
        <button
          onClick={onNavigateToNotifications}
          className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title="View Early-Warning Alerts"
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900 animate-ping" />
          )}
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title="Toggle Dark/Light Mode"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>
      </div>
    </header>
  );
}
