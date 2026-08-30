import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  FileDown,
  TrendingDown,
  AlertTriangle,
  Flame,
  BookOpen,
  DollarSign,
  GraduationCap,
  Sparkles,
  Calendar,
  Layers
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { api } from '../services/api';
import { exportBatchClassReport } from '../components/PdfGenerator';

export function AnalyticsView() {
  const [data, setData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [analyticsRes, dashRes] = await Promise.all([
          api.getAnalytics(),
          api.getDashboardKpis()
        ]);
        setData(analyticsRes);
        setDashboardData(dashRes);
      } catch (err) {
        console.error('Analytics fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-slate-500 space-y-2">
        <div className="w-8 h-8 mx-auto rounded-full border-3 border-teal-500 border-t-transparent animate-spin" />
        <p className="text-xs">Loading institutional analytics...</p>
      </div>
    );
  }

  const { branchStats = [], semesterStats = [], feeSummary = {}, topBacklogSubjects = [], attendanceMonthly = [] } = data || {};
  const criticalStudents = dashboardData?.criticalStudents || [];

  return (
    <div className="p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-bold text-xs">
            <BarChart3 className="w-4 h-4" />
            <span>Institute Intelligence & Cross-Departmental Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight mt-1">
            Institutional Attrition & Welfare Insights
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
            Departmental risk comparisons, semester progression heatmaps, fee exposure, and backlog frequency logs.
          </p>
        </div>

        <button
          onClick={() => exportBatchClassReport(branchStats, criticalStudents)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer self-start md:self-auto"
        >
          <FileDown className="w-4 h-4" />
          <span>Export Institutional Dossier (PDF)</span>
        </button>
      </div>

      {/* Top Aggregated Metric Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-slate-500">Total Fee Overdue Exposure</span>
            <h3 className="text-2xl font-black font-heading text-slate-900 dark:text-white mt-1">
              ₹{(feeSummary.totalOverdueAmount || 0).toLocaleString('en-IN')}
            </h3>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium">
              {feeSummary.totalOverdueRecords || 0} pending account records (Avg {feeSummary.avgDaysOverdue || 0}d delay)
            </p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-slate-500">Highest Risk Department</span>
            <h3 className="text-2xl font-black font-heading text-slate-900 dark:text-white mt-1">
              Computer Engineering
            </h3>
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 font-medium">
              21.1% at-risk population (8 flagged cases)
            </p>
          </div>
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 border border-rose-500/20">
            <Flame className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-slate-500">Critical Semester Vulnerability</span>
            <h3 className="text-2xl font-black font-heading text-slate-900 dark:text-white mt-1">
              Semester 4 & 5
            </h3>
            <p className="text-xs text-teal-600 dark:text-teal-400 mt-1 font-medium">
              Highest transition point for KT backlogs
            </p>
          </div>
          <div className="p-3 rounded-xl bg-teal-500/10 text-teal-600 border border-teal-500/20">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Branch Breakdown Stacked Bar Chart */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
              Department-Wise Risk Tier Stack
            </h3>
            <p className="text-xs text-slate-500">Student count grouped by academic department and classified risk tier</p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={branchStats} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="branch" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0F172A', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="low_count" name="Low Risk" fill="#22C55E" stackId="a" />
              <Bar dataKey="medium_count" name="Medium Risk" fill="#F59E0B" stackId="a" />
              <Bar dataKey="high_count" name="High Risk" fill="#F97316" stackId="a" />
              <Bar dataKey="critical_count" name="Critical Risk" fill="#EF4444" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Semester Heatmap & Top Backlog Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Semester Progression Table */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <span>Semester-Wise Telemetry Breakdown</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Semester</th>
                  <th className="py-2.5 px-3">Enrolled</th>
                  <th className="py-2.5 px-3">At-Risk</th>
                  <th className="py-2.5 px-3">Critical</th>
                  <th className="py-2.5 px-3">Avg Risk Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {semesterStats.map(s => (
                  <tr key={s.semester} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">Semester {s.semester}</td>
                    <td className="py-2.5 px-3 font-mono">{s.total_students}</td>
                    <td className="py-2.5 px-3 font-mono text-orange-600 font-semibold">{s.at_risk_count}</td>
                    <td className="py-2.5 px-3 font-mono text-rose-600 font-bold">{s.critical_count}</td>
                    <td className="py-2.5 px-3 font-mono">{s.avg_risk_score}/100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Backlog Subjects */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-rose-500" />
            <span>Highest Failure Frequency Courses (KT Backlogs)</span>
          </h3>

          <div className="space-y-3">
            {topBacklogSubjects.map(sub => (
              <div key={sub.subject} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{sub.subject}</p>
                  <p className="text-slate-400">Core Engineering Course</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-mono font-bold">
                  {sub.subject_fail_count} Active KT(s)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
