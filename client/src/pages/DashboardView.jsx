import React, { useState, useEffect } from 'react';
import {
  Users,
  AlertTriangle,
  Flame,
  Clock,
  Sparkles,
  UploadCloud,
  FileDown,
  ArrowRight,
  TrendingDown,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
  ExternalLink,
  Layers,
  GraduationCap
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';
import { RiskBadge } from '../components/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';
import { exportBatchClassReport } from '../components/PdfGenerator';

export function DashboardView({ onSelectStudent, onNavigateToUpload, onNavigateToStudents }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      setIsRefreshing(true);
      const res = await api.getDashboardKpis();
      setData(res);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-teal-500 border-t-transparent animate-spin" />
        <p className="text-sm font-medium text-slate-500 animate-pulse">
          Computing institute risk telemetry & fusing spreadsheets...
        </p>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const tierDistribution = data?.tierDistribution || { Low: 0, Medium: 0, High: 0, Critical: 0 };
  const criticalStudents = data?.criticalStudents || [];
  const scatterData = data?.scatterData || [];
  const branchBreakdown = data?.branchBreakdown || [];

  // Pie chart data
  const pieData = [
    { name: 'Low Risk', value: tierDistribution.Low || 0, color: '#22C55E' },
    { name: 'Medium Risk', value: tierDistribution.Medium || 0, color: '#F59E0B' },
    { name: 'High Risk', value: tierDistribution.High || 0, color: '#F97316' },
    { name: 'Critical Risk', value: tierDistribution.Critical || 0, color: '#EF4444' }
  ];

  return (
    <div className="p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">
            Institute Academic Risk Radar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time dropout early-warning fusing Attendance, Marks, Backlogs, and Fee Records.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={fetchDashboard}
            disabled={isRefreshing}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => exportBatchClassReport(branchBreakdown, criticalStudents)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export Class Report (PDF)</span>
          </button>

          <button
            onClick={onNavigateToUpload}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Ingest Spreadsheets</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Monitored Students"
          value={kpis.totalStudents || 0}
          subtitle="4 Engineering Branches • Semesters 3–7"
          icon={Users}
          color="blue"
          badge="100% Ingested"
        />

        <StatCard
          title="At-Risk Population"
          value={`${kpis.atRiskPct || 0}%`}
          subtitle={`${kpis.atRiskCount || 0} students in High & Critical tiers`}
          icon={AlertTriangle}
          color="amber"
          trend="+2.1% this month"
        />

        <StatCard
          title="Critical Priority Cases"
          value={kpis.criticalCount || 0}
          subtitle="Requires immediate mentor counselling"
          icon={Flame}
          color="rose"
          badge="Urgent Action"
        />

        <StatCard
          title="Institute Avg Attendance"
          value={`${kpis.avgAttendance || 0}%`}
          subtitle="65% college minimum compliance line"
          icon={Clock}
          color="teal"
          trend="Target: 75%"
        />
      </div>

      {/* Analytics Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Distribution Pie Chart */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  Risk Tier Distribution
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Hybrid Rule + ML Model Classification
                </p>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Total: {kpis.totalStudents}
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [`${val} Students`, name]}
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderRadius: '10px',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.1)',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
            {pieData.map(item => (
              <div key={item.name} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white font-mono">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scatter Chart: Attendance vs Risk Score */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                Attendance Deficit vs. Risk Score Correlation
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Students below 65% attendance sharply cluster into High & Critical tiers
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-rose-500 font-semibold">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                Critical
              </span>
              <span className="flex items-center gap-1.5 text-emerald-500 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Low
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis
                  type="number"
                  dataKey="attendance"
                  name="Attendance"
                  unit="%"
                  domain={[20, 100]}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="riskScore"
                  name="Risk Score"
                  domain={[0, 100]}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    if (payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-2.5 rounded-xl bg-slate-900 text-white text-xs border border-slate-700 shadow-xl space-y-1">
                          <p className="font-bold">{data.name}</p>
                          <p className="text-slate-400">{data.studentId} • {data.branch}</p>
                          <div className="flex items-center justify-between gap-4 pt-1">
                            <span>Attendance: <b className="text-white">{data.attendance}%</b></span>
                            <span>Risk Score: <b className="text-rose-400">{data.riskScore}/100</b></span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter
                  name="Students"
                  data={scatterData}
                  fill="#0FA3A3"
                  shape={(props) => {
                    const { cx, cy, payload } = props;
                    const color = payload.tier === 'Critical' ? '#EF4444' : payload.tier === 'High' ? '#F97316' : payload.tier === 'Medium' ? '#F59E0B' : '#22C55E';
                    return <circle cx={cx} cy={cy} r={4.5} fill={color} fillOpacity={0.8} stroke="#fff" strokeWidth={1} />;
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-300 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-amber-600 shrink-0" />
              <b>Insight:</b> 87.5% of critical cases also have 2+ backlogs alongside sub-60% attendance.
            </span>
            <button
              onClick={onNavigateToStudents}
              className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Explore directory <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Top 10 Priority Critical Cases Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                Top Priority Intervention Roster (Critical Risk)
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Ranked by composite AI risk score with multi-factor trigger explainability.
            </p>
          </div>

          <button
            onClick={onNavigateToStudents}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 transition-colors cursor-pointer"
          >
            <span>View All 150 Students</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-6">Student Info</th>
                <th className="py-3.5 px-4">Department & Sem</th>
                <th className="py-3.5 px-4">Risk Tier & Score</th>
                <th className="py-3.5 px-4">Attendance</th>
                <th className="py-3.5 px-4">Backlogs</th>
                <th className="py-3.5 px-4">Fee Status</th>
                <th className="py-3.5 px-4">Counselling Status</th>
                <th className="py-3.5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
              {criticalStudents.map(student => (
                <tr
                  key={student.student_id}
                  onClick={() => onSelectStudent(student.student_id)}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-300">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                          {student.name}
                        </p>
                        <p className="text-xs text-slate-400 font-mono">
                          {student.student_id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4 text-xs">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{student.branch}</p>
                    <p className="text-slate-400">Semester {student.semester}</p>
                  </td>

                  <td className="py-4 px-4">
                    <RiskBadge tier={student.final_tier} score={student.final_score} size="sm" />
                  </td>

                  <td className="py-4 px-4 font-mono text-xs">
                    <span className={student.avg_attendance < 65 ? 'text-rose-600 font-bold' : 'text-slate-700 dark:text-slate-300'}>
                      {student.avg_attendance}%
                    </span>
                  </td>

                  <td className="py-4 px-4 text-xs font-mono">
                    <span className={student.active_backlogs > 0 ? 'px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 font-bold' : 'text-slate-400'}>
                      {student.active_backlogs} Active
                    </span>
                  </td>

                  <td className="py-4 px-4 text-xs">
                    {student.max_fee_overdue > 0 ? (
                      <span className="text-amber-600 dark:text-amber-400 font-medium">
                        {student.max_fee_overdue}d Overdue
                      </span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Paid
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-4">
                    <StatusBadge status={student.counselling_status} size="sm" />
                  </td>

                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStudent(student.student_id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors"
                      title="Open 360° Profile & What-If Simulator"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
