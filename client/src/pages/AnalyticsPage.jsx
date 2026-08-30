import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  FileText, 
  TrendingUp, 
  Download, 
  Sparkles, 
  Activity, 
  Layers,
  GraduationCap,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { api } from '../services/api';
import { useData } from '../contexts/DataContext';
import { exportBatchReport } from '../services/pdfExport';
import { formatCurrency, formatPercent } from '../utils/formatters';

export function AnalyticsPage() {
  const { refreshKey } = useData();
  const [overview, setOverview] = useState(null);
  const [branchData, setBranchData] = useState([]);
  const [semesterData, setSemesterData] = useState([]);
  const [monthlyAttendance, setMonthlyAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [ov, br, sem, mon, st] = await Promise.all([
        api.getOverview(),
        api.getBranchBreakdown(),
        api.getSemesterBreakdown(),
        api.getMonthlyAttendance(),
        api.getStudents({ limit: 200 })
      ]);
      setOverview(ov);
      setBranchData(br);
      setSemesterData(sem);
      setMonthlyAttendance(mon);
      setStudents(st.students || []);
    } catch (err) {
      console.error('Analytics load failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [refreshKey]);

  const handleExportPDF = () => {
    exportBatchReport(students, 'Comprehensive TSEC Institute Report');
  };

  if (loading && !overview) {
    return (
      <div className="py-20 text-center space-y-2">
        <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500">Aggregating cohort analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white border border-[#ECE7DD] text-slate-700 text-xs font-semibold mb-1 shadow-sm">
            <BarChart3 className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Institute Welfare Intelligence</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Cohort Analytics & Reports
          </h1>
          <p className="text-xs text-slate-500">
            Departmental attrition heatmaps, semester cross-sections, and printable Dean reports
          </p>
        </div>

        <button
          onClick={handleExportPDF}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1E3A5F] hover:bg-[#162D4A] text-white shadow-sm transition-all self-start sm:self-auto"
        >
          <FileText className="w-4 h-4 text-slate-300" />
          <span>Export Printable Dean Report (PDF)</span>
        </button>
      </div>

      {/* Monthly Attendance Timeline Line Chart */}
      <div className="p-6 rounded-2xl bg-white border border-[#ECE7DD] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              Institute-Wide Monthly Attendance Trajectory
            </h3>
            <p className="text-xs text-slate-500">
              Average percentage attendance across all semesters from July to December
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyAttendance} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="attGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1E3A5F" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#1E3A5F" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} unit="%" />
              <Tooltip
                formatter={(val) => [`${val}%`, 'Avg Attendance']}
                contentStyle={{
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '11px'
                }}
              />
              <Area type="monotone" dataKey="avgAttendance" stroke="#1E3A5F" strokeWidth={2.5} fillOpacity={1} fill="url(#attGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Branch Comparison & Semester Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Branch Risk Breakdown */}
        <div className="p-6 rounded-2xl bg-white border border-[#ECE7DD] shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              Branch Risk Profiles
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Comparing average risk scores and attendance across departments
            </p>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="branch" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="avgRiskScore" name="Avg Risk Score" fill="#EA580C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avgAttendance" name="Avg Attendance %" fill="#1E3A5F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Semester-Wise Risk Breakdown */}
        <div className="p-6 rounded-2xl bg-white border border-[#ECE7DD] shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              Semester Attrition Susceptibility
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Critical & High risk concentrations across Semesters 3, 5, and 7
            </p>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={semesterData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="semester" tickFormatter={(val) => `Sem ${val}`} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  labelFormatter={(val) => `Semester ${val}`}
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="critical_count" name="Critical Cases" fill="#DC2626" radius={[4, 4, 0, 0]} />
                <Bar dataKey="high_count" name="High Risk" fill="#EA580C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="medium_count" name="Medium Risk" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary Table: Departmental Risk Metrics Table */}
      <div className="p-6 rounded-2xl bg-white border border-[#ECE7DD] shadow-sm">
        <h3 className="font-bold text-sm text-slate-900 mb-4">
          Detailed Branch Performance & Attrition Matrix
        </h3>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Engineering Branch</th>
                <th className="p-3.5 text-center">Total Students</th>
                <th className="p-3.5 text-center">Avg Risk Score</th>
                <th className="p-3.5 text-center">Avg Attendance</th>
                <th className="p-3.5 text-center">Critical Cases</th>
                <th className="p-3.5 text-center">High Risk</th>
                <th className="p-3.5 text-center">Medium</th>
                <th className="p-3.5 text-center">Low Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {branchData.map((b) => (
                <tr key={b.branch} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3.5 font-bold text-slate-900">
                    {b.branch}
                  </td>
                  <td className="p-3.5 text-center font-medium">{b.totalStudents}</td>
                  <td className="p-3.5 text-center font-bold text-orange-700">
                    {b.avgRiskScore}/100
                  </td>
                  <td className="p-3.5 text-center font-semibold text-slate-800">
                    {b.avgAttendance}%
                  </td>
                  <td className="p-3.5 text-center font-extrabold text-rose-700">{b.critical}</td>
                  <td className="p-3.5 text-center font-bold text-orange-600">{b.high}</td>
                  <td className="p-3.5 text-center font-medium text-amber-600">{b.medium}</td>
                  <td className="p-3.5 text-center font-medium text-emerald-700">{b.low}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
