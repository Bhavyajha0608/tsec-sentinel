import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  FileText, 
  UserCheck, 
  Bell, 
  Phone, 
  Mail, 
  GraduationCap, 
  Clock, 
  Activity, 
  BookOpen, 
  IndianRupee, 
  TrendingUp, 
  TrendingDown,
  Sparkles,
  Sliders,
  Calendar,
  ShieldCheck,
  Flame,
  AlertTriangle
} from 'lucide-react';
import { api } from '../services/api';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ShapExplainabilityChart } from '../components/student/ShapExplainabilityChart';
import { WhatIfSimulator } from '../components/student/WhatIfSimulator';
import { AttendanceTrendChart } from '../components/student/AttendanceTrendChart';
import { MarksTrendChart } from '../components/student/MarksTrendChart';
import { CounsellingTimeline } from '../components/student/CounsellingTimeline';
import { AddCounsellingModal } from '../components/student/AddCounsellingModal';
import { exportStudentReport } from '../services/pdfExport';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, trends, counselling, notifications
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const data = await api.getStudentById(id);
      setStudentData(data);
    } catch (err) {
      console.error('Failed to fetch student details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500">Loading Student Welfare Dossier...</p>
      </div>
    );
  }

  if (!studentData || !studentData.student) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Student Record Not Found</h2>
        <button
          onClick={() => navigate('/students')}
          className="px-4 py-2 text-xs font-semibold rounded-xl bg-tsec-navy text-white"
        >
          Return to Student Matrix
        </button>
      </div>
    );
  }

  const { student, mentor, riskScore, attendanceRecords = [], marksRecords = [], attemptHistory = [], feeRecords = [], counsellingLogs = [], notifications = [] } = studentData;

  const avgAttendance = attendanceRecords.length > 0
    ? Math.round((attendanceRecords.reduce((a, b) => a + Number(b.attendance_percent), 0) / attendanceRecords.length) * 10) / 10
    : 85;

  const activeBacklogs = attemptHistory.filter(a => a.status === 'Fail' || a.status === 'Pending').length;
  const unpaidFees = feeRecords.reduce((acc, f) => acc + (!f.paid_date ? Number(f.amount_due) : 0), 0);
  const maxOverdueDays = feeRecords.reduce((acc, f) => (!f.paid_date && f.days_overdue > acc ? f.days_overdue : acc), 0);

  const marksAvg = marksRecords.length > 0
    ? Math.round((marksRecords.reduce((a, b) => a + Number(b.marks_obtained), 0) / marksRecords.length) * 10) / 10
    : 70;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={() => navigate('/students')}
          className="self-start inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-tsec-teal transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Student Matrix</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportStudentReport(studentData)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 shadow-sm transition-colors"
          >
            <FileText className="w-4 h-4 text-rose-500" />
            <span>Download PDF Dossier</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-tsec-teal hover:bg-tsec-tealHover text-white shadow-sm transition-colors"
          >
            <UserCheck className="w-4 h-4" />
            <span>Log Counselling Session</span>
          </button>
        </div>
      </div>

      {/* Student Profile Hero Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-5">
            {/* Avatar Placeholder */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-tsec-navy to-teal-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-teal-500/20 flex-shrink-0">
              {student.name.charAt(0)}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  {student.name}
                </h2>
                <RiskBadge tier={riskScore?.final_tier || 'Low'} score={riskScore?.final_score} size="lg" />
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                PRN / Roll No: <strong className="text-slate-800 dark:text-slate-200">{student.student_id}</strong> • Semester {student.semester}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300 pt-1">
                <span className="flex items-center space-x-1">
                  <GraduationCap className="w-4 h-4 text-teal-500" />
                  <span>{student.branch}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <UserCheck className="w-4 h-4 text-teal-500" />
                  <span>Mentor: {mentor ? mentor.name : 'Class Coordinator'}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Contact Details Panel */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-xs space-y-1.5 min-w-[260px]">
            <p className="font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[10px]">
              Guardian Contact Info
            </p>
            <p className="font-medium text-slate-900 dark:text-white">{student.guardian_name || 'Parent'}</p>
            <div className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-400">
              <Phone className="w-3.5 h-3.5 text-teal-500" />
              <span>{student.guardian_phone || '+91 98200 00000'}</span>
            </div>
            <div className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-400 truncate">
              <Mail className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" />
              <span className="truncate">{student.guardian_email || 'guardian@gmail.com'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Dimensions KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Attendance (6 Mo)</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className={`text-2xl font-extrabold ${avgAttendance < 65 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
              {avgAttendance}%
            </span>
            <span className="text-[10px] text-slate-400">Cutoff: 65%</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active Backlogs</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className={`text-2xl font-extrabold ${activeBacklogs > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-slate-900 dark:text-white'}`}>
              {activeBacklogs}
            </span>
            <span className="text-[10px] text-slate-400">KT Papers</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Pending Fee Due</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className={`text-xl sm:text-2xl font-extrabold ${unpaidFees > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600'}`}>
              {unpaidFees > 0 ? formatCurrency(unpaidFees) : 'Clear'}
            </span>
            {maxOverdueDays > 0 && (
              <span className="text-[10px] text-rose-500 font-semibold">{maxOverdueDays}d late</span>
            )}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Assessment Avg</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {marksAvg}%
            </span>
            <span className="text-[10px] text-teal-600 dark:text-teal-400 font-medium">Internal UTs</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 border-b-2 transition-all ${
            activeTab === 'overview'
              ? 'border-tsec-teal text-tsec-teal dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Risk Diagnostics & Simulator
        </button>

        <button
          onClick={() => setActiveTab('trends')}
          className={`pb-3 border-b-2 transition-all ${
            activeTab === 'trends'
              ? 'border-tsec-teal text-tsec-teal dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Attendance & Marks Trajectory
        </button>

        <button
          onClick={() => setActiveTab('counselling')}
          className={`pb-3 border-b-2 transition-all flex items-center space-x-1.5 ${
            activeTab === 'counselling'
              ? 'border-tsec-teal text-tsec-teal dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <span>Counselling Action Logs</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 dark:bg-slate-800">
            {counsellingLogs.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`pb-3 border-b-2 transition-all flex items-center space-x-1.5 ${
            activeTab === 'notifications'
              ? 'border-tsec-teal text-tsec-teal dark:text-teal-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <span>Alerts Dispatched</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 dark:bg-slate-800">
            {notifications.length}
          </span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Hybrid Risk Comparison Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-tsec-teal" />
                <h3 className="font-bold text-base text-slate-800 dark:text-white">
                  Hybrid Risk Scoring Synthesis
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                Combines transparent configurable rule weights (60%) with a trained multivariate logistic regression ML model (40%) to eliminate single-point bias.
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700 min-w-[100px]">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Rule Score</p>
                <p className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">
                  {riskScore?.rule_score || 0}
                </p>
              </div>

              <span className="text-slate-400 font-bold">+</span>

              <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700 min-w-[100px]">
                <p className="text-[10px] text-teal-500 uppercase font-semibold">ML Score</p>
                <p className="text-xl font-extrabold text-teal-600 dark:text-teal-400 mt-0.5">
                  {riskScore?.ml_score || 0}
                </p>
              </div>

              <span className="text-slate-400 font-bold">=</span>

              <div className="text-center p-3 rounded-xl bg-slate-900 text-white min-w-[120px] shadow-md">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Final Score</p>
                <p className="text-xl font-extrabold text-teal-300 mt-0.5">
                  {riskScore?.final_score || 0}/100
                </p>
              </div>
            </div>
          </div>

          {/* SHAP-lite Factor Breakdown Chart */}
          <ShapExplainabilityChart breakdown={riskScore?.breakdown} />

          {/* What-If Simulator Panel */}
          <WhatIfSimulator student={student} initialData={studentData} />
        </div>
      )}

      {activeTab === 'trends' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AttendanceTrendChart records={attendanceRecords} />
            <MarksTrendChart records={marksRecords} />
          </div>

          {/* Raw Attempt & Fee Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Backlog Attempt History */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold text-sm text-slate-800 dark:text-white mb-3 flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-orange-500" />
                <span>Subject Attempt & KT Backlog History</span>
              </h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200/60 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="p-2.5">Subject</th>
                      <th className="p-2.5">Attempt #</th>
                      <th className="p-2.5">Sem</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                    {attemptHistory.length === 0 ? (
                      <tr><td colSpan="4" className="p-4 text-center text-slate-400">No backlog records. Clean academic record!</td></tr>
                    ) : (
                      attemptHistory.map((a) => (
                        <tr key={a.id}>
                          <td className="p-2.5 font-medium text-slate-800 dark:text-slate-200">{a.subject}</td>
                          <td className="p-2.5 font-mono">Attempt {a.attempt_number}</td>
                          <td className="p-2.5">Sem {a.semester}</td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              a.status === 'Pass' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Fee Payment History */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold text-sm text-slate-800 dark:text-white mb-3 flex items-center space-x-2">
                <IndianRupee className="w-4 h-4 text-rose-500" />
                <span>Term Fee Payment Records</span>
              </h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200/60 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="p-2.5">Amount Due</th>
                      <th className="p-2.5">Due Date</th>
                      <th className="p-2.5">Days Late</th>
                      <th className="p-2.5">Payment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                    {feeRecords.length === 0 ? (
                      <tr><td colSpan="4" className="p-4 text-center text-slate-400">No fee ledger records available.</td></tr>
                    ) : (
                      feeRecords.map((f) => (
                        <tr key={f.id}>
                          <td className="p-2.5 font-bold text-slate-900 dark:text-white">{formatCurrency(f.amount_due)}</td>
                          <td className="p-2.5 text-slate-500">{f.due_date}</td>
                          <td className="p-2.5 font-mono">{f.days_overdue > 0 ? `${f.days_overdue} days` : 'On Time'}</td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              f.paid_date ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {f.paid_date ? 'Paid' : 'Unpaid'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'counselling' && (
        <CounsellingTimeline
          logs={counsellingLogs}
          onAddNoteClick={() => setIsModalOpen(true)}
        />
      )}

      {activeTab === 'notifications' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-800 dark:text-white">
                Dispatched Early-Warning Alerts
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Log of automated and manual notifications dispatched to mentor and guardian
              </p>
            </div>
          </div>

          {notifications.length === 0 ? (
            <div className="py-10 text-center text-slate-400 text-xs">
              No notifications dispatched for this student yet. Alerts trigger automatically when reaching High/Critical risk.
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                        {n.recipient_type} ({n.channel})
                      </span>
                      <span className="text-xs text-slate-500">{n.recipient_contact}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{formatDateTime(n.sent_at)}</span>
                  </div>

                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-mono bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    {n.message}
                  </p>

                  {n.message_hi && (
                    <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 font-sans italic bg-amber-50/50 dark:bg-amber-950/20 p-2.5 rounded-lg border border-amber-200/40">
                      <strong>Guardian Hindi Translation:</strong> {n.message_hi}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      <AddCounsellingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        student={student}
        onLogAdded={fetchDetails}
      />
    </div>
  );
}
