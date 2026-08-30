import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Download, 
  FileText, 
  ArrowUpDown, 
  Users, 
  Flame, 
  AlertTriangle, 
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { useData } from '../contexts/DataContext';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { exportBatchReport } from '../services/pdfExport';
import Papa from 'papaparse';

export function StudentsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshKey } = useData();

  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [branch, setBranch] = useState(searchParams.get('branch') || 'all');
  const [semester, setSemester] = useState(searchParams.get('semester') || 'all');
  const [tier, setTier] = useState(searchParams.get('tier') || 'all');
  const [sortBy, setSortBy] = useState('final_score');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.getStudents({
        search,
        branch,
        semester,
        tier,
        sortBy,
        sortOrder,
        page,
        limit: 25
      });
      setStudents(res.students);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error('Failed to fetch students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, branch, semester, tier, sortBy, sortOrder, page, refreshKey]);

  const handleExportCSV = () => {
    if (students.length === 0) return;
    const exportData = students.map(s => ({
      'Roll Number': s.student_id,
      'Full Name': s.name,
      'Branch': s.branch,
      'Semester': s.semester,
      'Risk Tier': s.final_tier,
      'Risk Score': s.final_score,
      'Rule Score': s.rule_score,
      'ML Score': s.ml_score,
      'Average Attendance (%)': s.avg_attendance,
      'Active Backlogs': s.active_backlogs,
      'Unpaid Fees (INR)': s.unpaid_fees,
      'Counselling Status': s.counselling_status,
      'Mentor': s.mentor_name,
      'Guardian Phone': s.guardian_phone
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TSEC_Sentinel_Student_Matrix_${branch}_${tier}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    exportBatchReport(students, branch === 'all' ? 'All TSEC Departments' : branch);
  };

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Student Risk Matrix
          </h1>
          <p className="text-xs text-slate-500">
            Comprehensive institutional cohort monitoring with multi-factor risk diagnostics
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-white border border-[#ECE7DD] text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#1E3A5F] hover:bg-[#162D4A] text-white shadow-sm transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download PDF Report</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#ECE7DD] shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, roll no, PRN, or parent..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-500"
            />
          </div>

          {/* Branch Filter */}
          <div>
            <select
              value={branch}
              onChange={(e) => {
                setBranch(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-500 font-medium"
            >
              <option value="all">All Branches</option>
              <option value="Computer Engineering">Computer Engineering</option>
              <option value="Information Technology">Information Technology</option>
              <option value="EXTC">EXTC</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
            </select>
          </div>

          {/* Semester Filter */}
          <div>
            <select
              value={semester}
              onChange={(e) => {
                setSemester(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-500 font-medium"
            >
              <option value="all">All Semesters</option>
              <option value="3">Semester 3</option>
              <option value="5">Semester 5</option>
              <option value="7">Semester 7</option>
            </select>
          </div>

          {/* Risk Tier Filter */}
          <div>
            <select
              value={tier}
              onChange={(e) => {
                setTier(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-500 font-medium"
            >
              <option value="all">All Risk Tiers</option>
              <option value="Critical">🔴 Critical Tier</option>
              <option value="High">🟠 High Tier</option>
              <option value="Medium">🟡 Medium Tier</option>
              <option value="Low">🟢 Low Tier</option>
            </select>
          </div>
        </div>

        {/* Filter Summary & Total Badge */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>
            Showing <strong className="text-slate-800">{students.length}</strong> of{' '}
            <strong className="text-slate-800">{total}</strong> students matching filters
          </span>

          {(search || branch !== 'all' || semester !== 'all' || tier !== 'all') && (
            <button
              onClick={() => {
                setSearch('');
                setBranch('all');
                setSemester('all');
                setTier('all');
                setPage(1);
              }}
              className="text-xs text-slate-700 hover:text-slate-900 hover:underline font-semibold"
            >
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Student Table */}
      <div className="bg-white rounded-2xl border border-[#ECE7DD] shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center space-y-2">
            <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500">Querying student records...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No students match the current filters"
              message="Try loosening your search query or selecting 'All Risk Tiers'."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200/80 dark:border-slate-800 select-none">
                <tr>
                  <th onClick={() => handleSort('name')} className="p-3.5 cursor-pointer hover:text-teal-600">
                    <div className="flex items-center space-x-1">
                      <span>Student Details</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="p-3.5">Branch & Semester</th>
                  <th onClick={() => handleSort('final_score')} className="p-3.5 text-center cursor-pointer hover:text-teal-600">
                    <div className="flex items-center justify-center space-x-1">
                      <span>Hybrid Risk Tier</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th onClick={() => handleSort('avg_attendance')} className="p-3.5 text-center cursor-pointer hover:text-teal-600">
                    <div className="flex items-center justify-center space-x-1">
                      <span>Attendance %</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th onClick={() => handleSort('active_backlogs')} className="p-3.5 text-center cursor-pointer hover:text-teal-600">
                    <div className="flex items-center justify-center space-x-1">
                      <span>Backlogs</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th onClick={() => handleSort('unpaid_fees')} className="p-3.5 cursor-pointer hover:text-teal-600">
                    <div className="flex items-center space-x-1">
                      <span>Fee Due Status</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="p-3.5">Assigned Mentor</th>
                  <th className="p-3.5">Counselling</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {students.map((s) => (
                  <tr
                    key={s.student_id}
                    onClick={() => navigate(`/students/${s.student_id}`)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="p-3.5">
                      <p className="font-bold text-slate-900 dark:text-white hover:text-tsec-teal">
                        {s.name}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono">{s.student_id}</p>
                    </td>

                    <td className="p-3.5">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{s.branch}</p>
                      <p className="text-[11px] text-slate-400">Sem {s.semester}</p>
                    </td>

                    <td className="p-3.5 text-center">
                      <RiskBadge tier={s.final_tier} score={s.final_score} />
                      <div className="text-[10px] text-slate-400 mt-0.5 space-x-1.5">
                        <span>Rule: {s.rule_score}</span>
                        <span>•</span>
                        <span>ML: {s.ml_score}</span>
                      </div>
                    </td>

                    <td className="p-3.5 text-center">
                      <span className={`font-bold text-xs ${
                        s.avg_attendance < 65 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'
                      }`}>
                        {s.avg_attendance}%
                      </span>
                    </td>

                    <td className="p-3.5 text-center font-bold">
                      <span className={s.active_backlogs > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-slate-400'}>
                        {s.active_backlogs}
                      </span>
                    </td>

                    <td className="p-3.5 font-medium text-slate-700 dark:text-slate-300">
                      {s.unpaid_fees > 0 ? (
                        <div>
                          <p className="text-rose-600 dark:text-rose-400 font-semibold">{formatCurrency(s.unpaid_fees)}</p>
                          <p className="text-[10px] text-slate-400">{s.max_overdue_days}d overdue</p>
                        </div>
                      ) : (
                        <span className="text-emerald-600 dark:text-emerald-400">Cleared</span>
                      )}
                    </td>

                    <td className="p-3.5 text-slate-600 dark:text-slate-400 text-xs">
                      {s.mentor_name || 'Class Coordinator'}
                    </td>

                    <td className="p-3.5">
                      <StatusBadge status={s.counselling_status} />
                    </td>

                    <td className="p-3.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/students/${s.student_id}`);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:hover:bg-teal-900/50 dark:text-teal-300 transition-colors"
                      >
                        Profile →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
