import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  Phone,
  Mail,
  AlertTriangle,
  Flame,
  CheckCircle2,
  FileDown,
  Sparkles,
  Sliders,
  Send,
  Clock,
  BookOpen,
  DollarSign,
  TrendingDown,
  TrendingUp,
  BrainCircuit,
  MessageSquarePlus,
  RefreshCw
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  ReferenceLine
} from 'recharts';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';
import { exportStudentPdfReport } from '../components/PdfGenerator';

export function StudentDetailView({ studentId, onBack }) {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Simulator state
  const [simAttendance, setSimAttendance] = useState(75);
  const [simBacklogs, setSimBacklogs] = useState(0);
  const [simFeeOverdue, setSimFeeOverdue] = useState(0);
  const [simResult, setSimResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Counselling note state
  const [newNote, setNewNote] = useState('');
  const [newStatus, setNewStatus] = useState('Contacted');
  const [newActionPlan, setNewActionPlan] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);

  // Manual notification dispatch state
  const [manualMsg, setManualMsg] = useState('');
  const [manualRecipient, setManualRecipient] = useState('Guardian');
  const [isDispatching, setIsDispatching] = useState(false);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const data = await api.getStudentById(studentId);
      setProfile(data);
      if (data?.metrics) {
        setSimAttendance(data.metrics.avgAttendance || 75);
        setSimBacklogs(data.metrics.activeBacklogsCount || 0);
        setSimFeeOverdue(data.metrics.feeDaysOverdue || 0);
      }
    } catch (err) {
      console.error('Error fetching student profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [studentId]);

  // Run What-If simulation
  const handleSimulate = async (att, backlogs, fee) => {
    try {
      setIsSimulating(true);
      const res = await api.simulateStudentRisk(studentId, {
        simulatedAttendance: att !== undefined ? att : simAttendance,
        simulatedBacklogs: backlogs !== undefined ? backlogs : simBacklogs,
        simulatedFeeDaysOverdue: fee !== undefined ? fee : simFeeOverdue
      });
      setSimResult(res.result);
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  useEffect(() => {
    if (profile) {
      handleSimulate(simAttendance, simBacklogs, simFeeOverdue);
    }
  }, [simAttendance, simBacklogs, simFeeOverdue]);

  const handleAddCounsellingNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      setIsSavingNote(true);
      await api.addCounsellingLog({
        student_id: studentId,
        mentor_id: profile?.student?.mentor_id || 'MTR001',
        note: newNote.trim(),
        status: newStatus,
        action_plan: newActionPlan.trim()
      });
      setNewNote('');
      setNewActionPlan('');
      await fetchProfile();
    } catch (err) {
      console.error('Error adding counselling note:', err);
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleDispatchNotification = async (e) => {
    e.preventDefault();
    if (!manualMsg.trim()) return;

    try {
      setIsDispatching(true);
      const contact = manualRecipient === 'Guardian' ? profile.student.guardian_email : profile.mentor?.email;
      await api.dispatchNotification({
        student_id: studentId,
        recipient_type: manualRecipient,
        channel: 'Email',
        recipient_contact: contact || 'mentor@tsec.edu',
        subject: `TSEC Academic Welfare Alert: ${profile.student.name}`,
        message: manualMsg.trim()
      });
      setManualMsg('');
      await fetchProfile();
    } catch (err) {
      console.error('Error dispatching notification:', err);
    } finally {
      setIsDispatching(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 rounded-full border-3 border-teal-500 border-t-transparent animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading student 360° telemetry profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600">Student not found.</p>
        <button onClick={onBack} className="mt-4 text-teal-600 font-semibold hover:underline">
          Return to directory
        </button>
      </div>
    );
  }

  const { student, finalScore, finalTier, ruleScore, mlScore, breakdown = {}, metrics = {}, attendanceRecords = [], marksRecords = [], attemptHistory = [], feeRecords = [], counsellingLogs = [], notifications = [] } = profile;

  // SHAP-lite contribution bar data
  const contributionData = [
    { name: 'Attendance Deficit', points: breakdown.contributions?.attendance?.points || 0, fill: '#3B82F6' },
    { name: 'Active Backlogs', points: breakdown.contributions?.backlogs?.points || 0, fill: '#EF4444' },
    { name: 'Fee Overdue', points: breakdown.contributions?.fees?.points || 0, fill: '#F59E0B' },
    { name: 'Marks Trajectory', points: breakdown.contributions?.academics?.points || 0, fill: '#8B5CF6' }
  ];

  // Marks data grouped by test name
  const marksChartData = [
    { name: 'Term Test 1', score: 0 },
    { name: 'Term Test 2', score: 0 },
    { name: 'Term Test 3', score: 0 }
  ];

  const t1 = marksRecords.filter(m => m.test_name.includes('1'));
  const t2 = marksRecords.filter(m => m.test_name.includes('2'));
  const t3 = marksRecords.filter(m => m.test_name.includes('3'));

  if (t1.length > 0) marksChartData[0].score = Math.round((t1.reduce((s, x) => s + (x.marks_obtained / x.max_marks) * 100, 0) / t1.length) * 10) / 10;
  if (t2.length > 0) marksChartData[1].score = Math.round((t2.reduce((s, x) => s + (x.marks_obtained / x.max_marks) * 100, 0) / t2.length) * 10) / 10;
  if (t3.length > 0) marksChartData[2].score = Math.round((t3.reduce((s, x) => s + (x.marks_obtained / x.max_marks) * 100, 0) / t3.length) * 10) / 10;

  return (
    <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Student Directory</span>
      </button>

      {/* Student 360 Profile Header Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Avatar & Details */}
          <div className="flex items-start gap-5">
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center shrink-0 shadow-inner">
              <span className="text-2xl sm:text-3xl font-extrabold text-indigo-700 dark:text-indigo-300">
                {student.name.charAt(0)}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-heading">
                  {student.name}
                </h1>
                <RiskBadge tier={finalTier} score={finalScore} size="md" />
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-1">
                Roll / PRN: <span className="text-slate-800 dark:text-slate-200 font-bold">{student.student_id}</span> • {student.branch} • Semester {student.semester}
              </p>

              <div className="mt-3 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 flex-wrap">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {student.guardian_email || 'guardian@example.com'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {student.guardian_phone || '+91 98000 00000'}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-300">
                  Mentor: {profile.mentor ? profile.mentor.name : 'Dr. Archana Patankar'}
                </span>
              </div>
            </div>
          </div>

          {/* Risk Score Summary & Actions */}
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 shrink-0">
            <div className="text-center pr-4 border-r border-slate-200 dark:border-slate-700">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">AI Risk Score</p>
              <p className="text-3xl font-black font-heading text-slate-900 dark:text-white">
                {finalScore}<span className="text-sm font-normal text-slate-400">/100</span>
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                Rule: {ruleScore} | ML: {mlScore}
              </p>
            </div>

            <button
              onClick={() => exportStudentPdfReport(profile)}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Download Dossier (PDF)</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
          {[
            { id: 'overview', label: '1. Overview & Explainability' },
            { id: 'trends', label: '2. Telemetry Trends' },
            { id: 'simulator', label: '3. What-If Simulator' },
            { id: 'counselling', label: `4. Counselling Log (${counsellingLogs.length})` },
            { id: 'notifications', label: `5. Alerts Sent (${notifications.length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'border-teal-600 text-teal-600 dark:text-teal-400 font-heading'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Overview & Explainability (SHAP-lite) */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Key Trigger Flags */}
          {breakdown.flags && breakdown.flags.length > 0 && (
            <div className="rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 p-5">
              <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold text-sm mb-3">
                <AlertTriangle className="w-4 h-4" />
                <span>Active Risk Trigger Flags Identified by Rule Engine</span>
              </div>
              <ul className="space-y-2 text-xs text-rose-900 dark:text-rose-200 font-medium">
                {breakdown.flags.map((flag, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 4 Metric Dimension Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Attendance %</span>
              <p className={`text-2xl font-extrabold mt-1 font-heading ${metrics.avgAttendance < 65 ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>
                {metrics.avgAttendance}%
              </p>
              <p className="text-[11px] text-slate-400 mt-1">65% college cutoff line</p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Active Backlogs</span>
              <p className={`text-2xl font-extrabold mt-1 font-heading ${metrics.activeBacklogsCount > 0 ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>
                {metrics.activeBacklogsCount} <span className="text-xs font-normal text-slate-500">subject(s)</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Pending university exams</p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Fee Overdue</span>
              <p className={`text-2xl font-extrabold mt-1 font-heading ${metrics.feeDaysOverdue > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {metrics.feeDaysOverdue > 0 ? `${metrics.feeDaysOverdue} days` : 'Clear'}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Accounts department status</p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Internal Marks Trend</span>
              <p className="text-base font-bold mt-2 font-heading text-slate-900 dark:text-white">
                {metrics.marksTrendText || 'Stable'}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">3 term tests progression</p>
            </div>
          </div>

          {/* Explainable AI Bar Chart (SHAP-lite) */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  Explainable Risk Factor Contribution (SHAP-Lite)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Points contributed by each telemetry dimension towards the composite risk score
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={contributionData} layout="vertical" margin={{ left: 20, right: 30, top: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis type="number" domain={[0, 40]} tick={{ fontSize: 11 }} unit=" pts" />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={130} />
                  <Tooltip
                    formatter={(val) => [`${val} Risk Penalty Points`, 'Impact']}
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="points" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Telemetry Trends */}
      {activeTab === 'trends' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 6-Month Attendance Line Chart */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                    6-Month Attendance Trajectory
                  </h3>
                  <p className="text-xs text-slate-500">Monthly attendance percentage against 65% college cutoff</p>
                </div>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={attendanceRecords} margin={{ top: 10, right: 20, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} tickFormatter={(m) => m.split(' ')[0]} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                    <Tooltip
                      formatter={(val) => [`${val}%`, 'Attendance']}
                      contentStyle={{ backgroundColor: '#0F172A', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <ReferenceLine y={65} stroke="#EF4444" strokeDasharray="4 4" label={{ value: '65% Cutoff', fill: '#EF4444', fontSize: 10 }} />
                    <Line type="monotone" dataKey="attendance_percent" stroke="#0FA3A3" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Term Test Marks Progression */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                    Internal Test Progression (Average %)
                  </h3>
                  <p className="text-xs text-slate-500">Aggregate score trajectory across Term Tests 1, 2, and 3</p>
                </div>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={marksChartData} margin={{ top: 10, right: 20, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                    <Tooltip
                      formatter={(val) => [`${val}%`, 'Average Score']}
                      contentStyle={{ backgroundColor: '#0F172A', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Line type="monotone" dataKey="score" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Subject Backlog Log & Fee Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-heading mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-500" />
                <span>Subject Attempt Register</span>
              </h3>
              {attemptHistory.length === 0 ? (
                <p className="text-xs text-slate-400">No backlog records found. First attempt clearance.</p>
              ) : (
                <div className="space-y-2">
                  {attemptHistory.map(att => (
                    <div key={att.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{att.subject}</p>
                        <p className="text-slate-400">Semester {att.semester} • Attempt #{att.attempt_number}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded font-mono font-bold ${att.status === 'Fail' ? 'bg-rose-100 dark:bg-rose-950 text-rose-600' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600'}`}>
                        {att.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-heading mb-3 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <span>Tuition & Fee Payment Records</span>
              </h3>
              {feeRecords.length === 0 ? (
                <p className="text-xs text-slate-400">No fee records found.</p>
              ) : (
                <div className="space-y-2">
                  {feeRecords.map(fee => (
                    <div key={fee.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">Amount Due: ₹{fee.amount_due?.toLocaleString('en-IN')}</p>
                        <p className="text-slate-400">Due Date: {fee.due_date} {fee.paid_date ? `(Paid: ${fee.paid_date})` : ''}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded font-medium ${fee.status === 'Overdue' ? 'bg-rose-100 dark:bg-rose-950 text-rose-600' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600'}`}>
                          {fee.status}
                        </span>
                        {fee.days_overdue > 0 && (
                          <p className="text-[10px] text-slate-400 mt-1 font-mono">{fee.days_overdue} days delay</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: What-If Simulator (High Impact) */}
      {activeTab === 'simulator' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-8 animate-in fade-in duration-200">
          <div>
            <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-bold text-sm">
              <Sparkles className="w-5 h-5" />
              <span>Intervention & Prognosis Simulator</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-heading mt-1">
              "What-If" Academic Recovery Simulation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Simulate how mentor actions (e.g. boosting attendance to 78%, clearing backlogs, or resolving fee delays) alter this student's risk tier in real-time.
            </p>
          </div>

          {/* Comparison Live Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase">Current Actual State</span>
              <div className="mt-2 flex items-center gap-3">
                <RiskBadge tier={finalTier} score={finalScore} size="lg" />
                <span className="text-xs text-slate-500 font-mono">
                  Attendance: {metrics.avgAttendance}% • {metrics.activeBacklogsCount} Backlogs
                </span>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold text-teal-600 dark:text-teal-400 uppercase">Projected Post-Intervention State</span>
              <div className="mt-2 flex items-center gap-3">
                {simResult ? (
                  <>
                    <RiskBadge tier={simResult.finalTier} score={simResult.finalScore} size="lg" />
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {simResult.finalScore < finalScore ? `↓ Reduces risk by ${finalScore - simResult.finalScore} pts` : 'No change'}
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-slate-400">Computing projection...</span>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Sliders */}
          <div className="space-y-6 max-w-2xl">
            {/* Slider 1: Attendance */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Target Remedial Attendance %:</span>
                <span className="font-mono text-sm font-bold text-teal-600 dark:text-teal-400">{simAttendance}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                step="1"
                value={simAttendance}
                onChange={(e) => setSimAttendance(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>30% (Critical)</span>
                <span>65% (Cutoff)</span>
                <span>85%+ (Compliant)</span>
              </div>
            </div>

            {/* Slider 2: Backlogs */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Cleared Backlog Subjects:</span>
                <span className="font-mono text-sm font-bold text-teal-600 dark:text-teal-400">{simBacklogs} remaining</span>
              </div>
              <input
                type="range"
                min="0"
                max="4"
                step="1"
                value={simBacklogs}
                onChange={(e) => setSimBacklogs(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0 Backlogs (All Cleared)</span>
                <span>2 Backlogs</span>
                <span>4 Backlogs</span>
              </div>
            </div>

            {/* Slider 3: Fee Overdue */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Fee Clearance Delay (Days):</span>
                <span className="font-mono text-sm font-bold text-teal-600 dark:text-teal-400">{simFeeOverdue} days</span>
              </div>
              <input
                type="range"
                min="0"
                max="90"
                step="5"
                value={simFeeOverdue}
                onChange={(e) => setSimFeeOverdue(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0 Days (Paid in Full)</span>
                <span>30 Days (Threshold)</span>
                <span>90 Days Overdue</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Counselling Tracker & Timeline */}
      {activeTab === 'counselling' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
          {/* Add Note Form */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs h-fit">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading mb-4 flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-teal-600" />
              <span>Record Mentor Action</span>
            </h3>

            <form onSubmit={handleAddCounsellingNote} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Intervention Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                >
                  <option value="Contacted">Contacted Student / Guardian</option>
                  <option value="Scheduled">Counselling Session Scheduled</option>
                  <option value="Resolved">Resolved / Plan Active</option>
                  <option value="Flagged">Flagged for Dean Escalation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mentor Observations & Discussion
                </label>
                <textarea
                  rows="3"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="e.g. Conducted counselling in Dept Cabin. Student committed to extra math tutorials and submitting medical leaves..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Corrective Action Plan
                </label>
                <input
                  type="text"
                  value={newActionPlan}
                  onChange={(e) => setNewActionPlan(e.target.value)}
                  placeholder="e.g. Weekly attendance review on Fridays"
                  className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingNote}
                className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSavingNote ? 'Saving Note...' : 'Log Counselling Record'}</span>
              </button>
            </form>
          </div>

          {/* Timeline of Past Logs */}
          <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading mb-4">
              Counselling Intervention Audit Timeline
            </h3>

            {counsellingLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No counselling sessions recorded yet. Record the first outreach on the left.
              </p>
            ) : (
              <div className="space-y-4">
                {counsellingLogs.map(log => (
                  <div key={log.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={log.status} size="sm" />
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          by {log.mentor_name || 'Academic Mentor'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {log.timestamp}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      {log.note}
                    </p>

                    {log.action_plan && (
                      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-teal-700 dark:text-teal-300 font-medium">
                        <b>Action Plan:</b> {log.action_plan}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Notifications & Alerts Sent */}
      {activeTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
          {/* Dispatch Alert Form */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs h-fit">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading mb-4 flex items-center gap-2">
              <Send className="w-4 h-4 text-teal-600" />
              <span>Dispatch Supportive Alert</span>
            </h3>

            <form onSubmit={handleDispatchNotification} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Recipient
                </label>
                <select
                  value={manualRecipient}
                  onChange={(e) => setManualRecipient(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                >
                  <option value="Guardian">Guardian ({student.guardian_name || 'Parent'})</option>
                  <option value="Mentor">Assigned Mentor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Alert Message Body
                </label>
                <textarea
                  rows="4"
                  value={manualMsg}
                  onChange={(e) => setManualMsg(e.target.value)}
                  placeholder="Dear Guardian, This is an academic welfare note from TSEC to arrange a counselling check-in..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isDispatching}
                className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isDispatching ? 'Dispatching...' : 'Dispatch Alert'}</span>
              </button>
            </form>
          </div>

          {/* History List */}
          <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading mb-4">
              Dispatched Alert History
            </h3>

            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No alerts dispatched yet for this student.
              </p>
            ) : (
              <div className="space-y-3">
                {notifications.map(notif => (
                  <div key={notif.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        [{notif.channel}] to {notif.recipient_type} ({notif.recipient_contact})
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">{notif.sent_at}</span>
                    </div>
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      Subject: {notif.subject}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line bg-white/60 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800">
                      {notif.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
