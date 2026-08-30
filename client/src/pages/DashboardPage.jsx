import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  AlertTriangle, 
  Flame, 
  CheckCircle2, 
  UploadCloud, 
  Sparkles, 
  ArrowUpRight, 
  Search,
  BookOpen,
  IndianRupee,
  Activity,
  Sliders,
  ExternalLink,
  GraduationCap,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { api } from '../services/api';
import { useData } from '../contexts/DataContext';
import { StatCard } from '../components/common/StatCard';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatCurrency, formatPercent } from '../utils/formatters';
import confetti from 'canvas-confetti';

export function DashboardPage() {
  const navigate = useNavigate();
  const { refreshKey, triggerDataRefresh } = useData();
  const [overview, setOverview] = useState(null);
  const [branchData, setBranchData] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [ov, br, wl] = await Promise.all([
        api.getOverview(),
        api.getBranchBreakdown(),
        api.getCriticalWatchlist()
      ]);
      setOverview(ov);
      setBranchData(br);
      setWatchlist(wl);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [refreshKey]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await api.loadSampleDataset();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      triggerDataRefresh();
    } catch (err) {
      alert('Seeding error: ' + err.message);
    } finally {
      setSeeding(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-9 h-9 border-3 border-slate-700 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Loading TSEC Sentinel Intelligence...</p>
      </div>
    );
  }

  // Elegant Institutional Chart Palette
  const pieData = overview ? [
    { name: 'Low Risk', value: overview.tiers?.Low || 0, color: '#16A34A' },
    { name: 'Medium Risk', value: overview.tiers?.Medium || 0, color: '#D97706' },
    { name: 'High Risk', value: overview.tiers?.High || 0, color: '#EA580C' },
    { name: 'Critical Risk', value: overview.tiers?.Critical || 0, color: '#DC2626' }
  ] : [];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Executive Academic Leadership Header Card */}
      <div className="relative overflow-hidden rounded-3xl bg-[#1E3A5F] p-7 sm:p-8 text-white shadow-md border border-[#162D4A]">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5 text-slate-300" />
              <span>Thadomal Shahani Engineering College • Student Welfare</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              TSEC Sentinel Intelligence Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal">
              Unified early-warning system analyzing attendance patterns, test progressions, backlog histories, and fee ledgers to identify at-risk engineering students before final exams.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition-all shadow-sm"
            >
              <Sparkles className={`w-3.5 h-3.5 text-slate-300 ${seeding ? 'animate-spin' : ''}`} />
              <span>{seeding ? 'Reloading...' : 'Reload 150 Sample Students'}</span>
            </button>

            <button
              onClick={() => navigate('/upload')}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold transition-all shadow-md"
            >
              <UploadCloud className="w-4 h-4 text-tsec-navy" />
              <span>Ingest Spreadsheets</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Monitored Students"
          value={overview?.totalStudents || 0}
          subtitle="Across 4 Engineering Branches"
          icon={Users}
          color="navy"
          badge="Cohort Active"
        />

        <StatCard
          title="Critical Interventions"
          value={overview?.tiers?.Critical || 0}
          subtitle="Emergency Counselling Required"
          icon={Flame}
          color="rose"
          badge="Score > 75"
        />

        <StatCard
          title="High Risk Cases"
          value={overview?.tiers?.High || 0}
          subtitle="Proactive Mentor Outreach"
          icon={AlertTriangle}
          color="orange"
          badge="Score 56-75"
        />

        <StatCard
          title="Avg Attendance"
          value={`${overview?.avgAttendance || 0}%`}
          subtitle="Statutory Minimum: 65%"
          icon={Activity}
          color={overview?.avgAttendance >= 75 ? 'emerald' : 'amber'}
          trend={overview?.avgAttendance >= 75 ? '+Consistent' : 'Warning'}
        />
      </div>

      {/* Secondary Row KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total At-Risk Ratio</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              {overview?.atRiskPercentage || 0}%
            </p>
            <p className="text-[11px] text-slate-500">{overview?.atRiskCount || 0} of {overview?.totalStudents || 0} students flagged</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 flex items-center justify-center font-bold text-sm border border-orange-200 dark:border-orange-900/60">
            %
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active KT / Backlogs</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              {overview?.totalActiveBacklogs || 0} Papers
            </p>
            <p className="text-[11px] text-slate-500">Across enrolled semesters</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center border border-amber-200 dark:border-amber-900/60">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Overdue Fee Sum</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              {formatCurrency(overview?.totalOverdueFees || 0)}
            </p>
            <p className="text-[11px] text-slate-500">Pending institute clearance</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 flex items-center justify-center border border-rose-200 dark:border-rose-900/60">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Distribution Donut */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Institutional Risk Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown across Low, Medium, High & Critical tiers
            </p>
          </div>

          <div className="h-52 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={78}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val, name) => [`${val} students (${Math.round((val / (overview?.totalStudents || 1)) * 100)}%)`, name]}
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  {item.name}: <strong className="text-slate-900 dark:text-white">{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Branch-Wise Risk Distribution Stacked Bar */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Departmental Risk Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Risk severity distribution across Computer, IT, EXTC, and Mechanical
              </p>
            </div>
            <button
              onClick={() => navigate('/analytics')}
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-tsec-navy dark:hover:text-white flex items-center"
            >
              Full Analytics <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={branchData}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="branch" tick={{ fontSize: 10 }} interval={0} />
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
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="critical" name="Critical" fill="#DC2626" stackId="a" />
                <Bar dataKey="high" name="High" fill="#EA580C" stackId="a" />
                <Bar dataKey="medium" name="Medium" fill="#D97706" stackId="a" />
                <Bar dataKey="low" name="Low" fill="#16A34A" stackId="a" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Critical Students Watchlist Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 flex items-center justify-center border border-rose-200 dark:border-rose-900/60">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Urgent Intervention Watchlist
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Top students flagged with highest attrition probabilities requiring immediate mentor engagement
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/students?tier=Critical')}
            className="self-start sm:self-auto text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors border border-slate-200/60 dark:border-slate-700"
          >
            View Full Matrix ({overview?.totalStudents || 0}) →
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/60 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200/60 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Student Details</th>
                <th className="p-3.5">Department & Sem</th>
                <th className="p-3.5 text-center">Risk Classification</th>
                <th className="p-3.5 text-center">Attendance %</th>
                <th className="p-3.5 text-center">Backlogs</th>
                <th className="p-3.5">Unpaid Fees</th>
                <th className="p-3.5">Counselling Status</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              {watchlist.map((st) => (
                <tr
                  key={st.student_id}
                  onClick={() => navigate(`/students/${st.student_id}`)}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <td className="p-3.5">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {st.name}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">{st.student_id}</p>
                  </td>

                  <td className="p-3.5">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{st.branch}</p>
                    <p className="text-[11px] text-slate-500">Semester {st.semester}</p>
                  </td>

                  <td className="p-3.5 text-center">
                    <RiskBadge tier={st.final_tier} score={st.final_score} />
                  </td>

                  <td className="p-3.5 text-center">
                    <span className={`font-bold ${
                      st.avg_attendance < 65 ? 'text-rose-700 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'
                    }`}>
                      {st.avg_attendance}%
                    </span>
                  </td>

                  <td className="p-3.5 text-center font-bold">
                    <span className={st.active_backlogs > 0 ? 'text-orange-700 dark:text-orange-400' : 'text-slate-400'}>
                      {st.active_backlogs}
                    </span>
                  </td>

                  <td className="p-3.5 font-medium text-slate-700 dark:text-slate-300">
                    {st.unpaid_fees > 0 ? (
                      <span className="text-rose-700 dark:text-rose-400 font-semibold">{formatCurrency(st.unpaid_fees)}</span>
                    ) : (
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium">Cleared</span>
                    )}
                  </td>

                  <td className="p-3.5">
                    <StatusBadge status={st.counselling_status} />
                  </td>

                  <td className="p-3.5 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/students/${st.student_id}`);
                      }}
                      className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
                    >
                      Dossier →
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
