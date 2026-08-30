import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Save, 
  RefreshCw, 
  Sparkles, 
  ShieldCheck, 
  AlertCircle, 
  ArrowRight,
  TrendingDown,
  Layers,
  HelpCircle
} from 'lucide-react';
import { api } from '../services/api';
import confetti from 'canvas-confetti';

export function RuleConfigPage() {
  const [config, setConfig] = useState({
    attendance_threshold: 65,
    attendance_weight: 30,
    backlog_weight_per_subject: 12,
    fee_overdue_days_threshold: 30,
    fee_overdue_weight: 20,
    marks_decline_weight: 25,
    tier_low_max: 30,
    tier_medium_max: 55,
    tier_high_max: 75
  });

  const [initialConfig, setInitialConfig] = useState(null);
  const [previewImpact, setPreviewImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const active = await api.getRuleConfig();
      setConfig(active);
      setInitialConfig(active);
      runImpactPreview(active);
    } catch (err) {
      console.error('Failed to load rule config:', err);
    } finally {
      setLoading(false);
    }
  };

  const runImpactPreview = async (candidate) => {
    try {
      const preview = await api.previewRuleImpact(candidate);
      setPreviewImpact(preview);
    } catch (err) {
      console.error('Preview impact error:', err);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleChange = (field, value) => {
    const updated = { ...config, [field]: Number(value) };
    setConfig(updated);
    runImpactPreview(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateRuleConfig({ ...config, autoRecompute: true });
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
      alert('✓ Rule Configuration saved! Risk scores and student tiers recomputed across the college.');
      await fetchConfig();
    } catch (err) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    const defaults = {
      attendance_threshold: 65,
      attendance_weight: 30,
      backlog_weight_per_subject: 12,
      fee_overdue_days_threshold: 30,
      fee_overdue_weight: 20,
      marks_decline_weight: 25,
      tier_low_max: 30,
      tier_medium_max: 55,
      tier_high_max: 75
    };
    setConfig(defaults);
    runImpactPreview(defaults);
  };

  if (loading && !initialConfig) {
    return (
      <div className="py-20 text-center space-y-2">
        <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500">Loading Rule Engine parameters...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold mb-1">
            <Sliders className="w-3.5 h-3.5" />
            <span>Admin Policy & Weight Engine</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Transparent Rule Configuration
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Fine-tune institutional penalty weights and cutoffs with instant cohort migration preview
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors"
          >
            Reset Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-tsec-teal hover:bg-tsec-tealHover text-white shadow-lg shadow-teal-500/25 transition-all transform active:scale-98"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving & Recomputing...' : 'Save & Recompute All'}</span>
          </button>
        </div>
      </div>

      {/* Live Impact Preview Card */}
      {previewImpact && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-tsec-navy to-slate-900 text-white shadow-xl border border-slate-800">
          <div className="flex items-center space-x-2.5 mb-4">
            <Sparkles className="w-5 h-5 text-teal-400" />
            <div>
              <h3 className="font-bold text-sm text-white">Live Tier Migration Forecast</h3>
              <p className="text-[11px] text-slate-300">
                Simulated student distribution shifts based on your current unsaved slider positions ({previewImpact.totalStudents} total students)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Low */}
            <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-800/80">
              <span className="text-[10px] text-emerald-300 uppercase font-bold tracking-wider">🟢 Low Tier (Healthy)</span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-emerald-400">
                  {previewImpact.after?.Low || 0}
                </span>
                <span className="text-xs text-slate-400">
                  was {previewImpact.before?.Low || 0}
                </span>
              </div>
            </div>

            {/* Medium */}
            <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-800/80">
              <span className="text-[10px] text-amber-300 uppercase font-bold tracking-wider">🟡 Medium Tier</span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-amber-400">
                  {previewImpact.after?.Medium || 0}
                </span>
                <span className="text-xs text-slate-400">
                  was {previewImpact.before?.Medium || 0}
                </span>
              </div>
            </div>

            {/* High */}
            <div className="p-3.5 rounded-2xl bg-orange-950/40 border border-orange-800/80">
              <span className="text-[10px] text-orange-300 uppercase font-bold tracking-wider">🟠 High Tier (Warning)</span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-orange-400">
                  {previewImpact.after?.High || 0}
                </span>
                <span className="text-xs text-slate-400">
                  was {previewImpact.before?.High || 0}
                </span>
              </div>
            </div>

            {/* Critical */}
            <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-800/80">
              <span className="text-[10px] text-rose-300 uppercase font-bold tracking-wider">🔴 Critical Tier</span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-rose-400">
                  {previewImpact.after?.Critical || 0}
                </span>
                <span className="text-xs text-slate-400">
                  was {previewImpact.before?.Critical || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rules Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attendance Rules */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 flex items-center justify-center font-bold">1</div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Attendance Deficit Penalty</h3>
              <p className="text-[11px] text-slate-500">Statutory threshold & weight multiplier</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-700 dark:text-slate-300">Statutory Cutoff Threshold</span>
              <span className="text-teal-600 font-bold">{config.attendance_threshold}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="80"
              value={config.attendance_threshold}
              onChange={(e) => handleChange('attendance_threshold', e.target.value)}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-700 dark:text-slate-300">Max Attendance Risk Weight</span>
              <span className="text-teal-600 font-bold">{config.attendance_weight} pts</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              value={config.attendance_weight}
              onChange={(e) => handleChange('attendance_weight', e.target.value)}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-500"
            />
          </div>
        </div>

        {/* Backlog KT Rules */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-orange-100 dark:bg-orange-950 text-orange-600 flex items-center justify-center font-bold">2</div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Subject Backlog Penalty</h3>
              <p className="text-[11px] text-slate-500">Weight applied per active failed subject attempt</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-700 dark:text-slate-300">Weight Per Active Backlog</span>
              <span className="text-orange-600 font-bold">{config.backlog_weight_per_subject} pts/subject</span>
            </div>
            <input
              type="range"
              min="5"
              max="25"
              value={config.backlog_weight_per_subject}
              onChange={(e) => handleChange('backlog_weight_per_subject', e.target.value)}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-700 dark:text-slate-300">Marks Progression Decline Weight</span>
              <span className="text-orange-600 font-bold">{config.marks_decline_weight} pts</span>
            </div>
            <input
              type="range"
              min="10"
              max="40"
              value={config.marks_decline_weight}
              onChange={(e) => handleChange('marks_decline_weight', e.target.value)}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
          </div>
        </div>

        {/* Fee Payment Overdue Rules */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold">3</div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Tuition Fee Overdue Penalty</h3>
              <p className="text-[11px] text-slate-500">Days overdue grace period & maximum penalty</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-700 dark:text-slate-300">Overdue Grace Cutoff</span>
              <span className="text-amber-600 font-bold">{config.fee_overdue_days_threshold} days</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={config.fee_overdue_days_threshold}
              onChange={(e) => handleChange('fee_overdue_days_threshold', e.target.value)}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-700 dark:text-slate-300">Max Fee Risk Weight</span>
              <span className="text-amber-600 font-bold">{config.fee_overdue_weight} pts</span>
            </div>
            <input
              type="range"
              min="5"
              max="35"
              value={config.fee_overdue_weight}
              onChange={(e) => handleChange('fee_overdue_weight', e.target.value)}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>
        </div>

        {/* Tier Boundary Thresholds */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-bold">4</div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Tier Cutoff Boundaries</h3>
              <p className="text-[11px] text-slate-500">Classifying scores into Low, Medium, High, Critical</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-700 dark:text-slate-300">Low Risk Upper Bound</span>
              <span className="text-emerald-600 font-bold">0 to {config.tier_low_max}</span>
            </div>
            <input
              type="range"
              min="20"
              max="40"
              value={config.tier_low_max}
              onChange={(e) => handleChange('tier_low_max', e.target.value)}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-700 dark:text-slate-300">High / Critical Cutoff (Alert Threshold)</span>
              <span className="text-rose-600 font-bold">&gt; {config.tier_high_max} (Critical)</span>
            </div>
            <input
              type="range"
              min="65"
              max="85"
              value={config.tier_high_max}
              onChange={(e) => handleChange('tier_high_max', e.target.value)}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
