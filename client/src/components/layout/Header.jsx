import React, { useState } from 'react';
import { Menu, Sun, Moon, Sparkles, Database, Shield, RefreshCw, Cloud, GraduationCap, Building2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useData } from '../../contexts/DataContext';
import { api } from '../../services/api';
import { SupabaseModal } from '../common/SupabaseModal';
import confetti from 'canvas-confetti';

export function Header({ setMobileOpen, onRefresh }) {
  const { user, loginDemo, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { triggerDataRefresh } = useData();
  const [seeding, setSeeding] = useState(false);
  const [supabaseOpen, setSupabaseOpen] = useState(false);

  const handleSeedDataset = async () => {
    if (confirm('Reload sample TSEC dataset with 150 realistic students across CS, IT, EXTC, and Mechanical branches?')) {
      setSeeding(true);
      try {
        await api.loadSampleDataset();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        if (onRefresh) onRefresh();
        triggerDataRefresh();
        alert('✓ Loaded 150 realistic students with 6-month attendance, marks, backlogs, fee history, and risk scores!');
      } catch (err) {
        alert('Failed to load dataset: ' + err.message);
      } finally {
        setSeeding(false);
      }
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#0E1A2C] border-b border-[#1A293E] text-white px-4 sm:px-6 py-3 transition-colors shadow-sm">
        <div className="flex items-center justify-between">
          {/* Mobile menu trigger & Breadcrumb */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 text-slate-400 hover:text-white lg:hidden rounded-lg hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">
                TSEC Academic Affairs & Student Welfare Cell
              </span>
              <h2 className="text-base font-extrabold text-white leading-tight">
                Student Attrition & Early-Warning Dashboard
              </h2>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Supabase Cloud Connect Button */}
            <button
              onClick={() => setSupabaseOpen(true)}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#182840] hover:bg-[#203350] text-slate-200 border border-[#263C5C] transition-all shadow-sm"
              title="Connect to Supabase PostgreSQL"
            >
              <Database className="w-3.5 h-3.5 text-slate-300" />
              <span className="hidden sm:inline">Supabase</span>
            </button>

            {/* One-Click Sample Dataset Seeder */}
            <button
              onClick={handleSeedDataset}
              disabled={seeding}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#182840] hover:bg-[#203350] text-slate-200 border border-[#263C5C] transition-all shadow-sm"
              title="Populate 150 realistic TSEC students instantly"
            >
              <Sparkles className={`w-3.5 h-3.5 text-slate-300 ${seeding ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">{seeding ? 'Reloading...' : 'Reload Sample Data'}</span>
              <span className="md:hidden">Sample</span>
            </button>

            {/* Role Switcher Chips */}
            <div className="hidden lg:flex items-center p-0.5 rounded-xl bg-[#0B1524] border border-[#1A293E] text-xs">
              <button
                onClick={() => loginDemo('Admin')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  isAdmin
                    ? 'bg-[#1E3A5F] text-white shadow-sm border border-[#2D5282]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Admin View
              </button>
              <button
                onClick={() => loginDemo('Mentor')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  !isAdmin
                    ? 'bg-[#1E3A5F] text-white shadow-sm border border-[#2D5282]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Mentor View
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Supabase Integration Modal */}
      <SupabaseModal
        isOpen={supabaseOpen}
        onClose={() => setSupabaseOpen(false)}
      />
    </>
  );
}
