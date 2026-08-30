import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Download,
  Users,
  ChevronRight,
  RefreshCw,
  SlidersHorizontal,
  ArrowUpDown,
  GraduationCap,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';

export function StudentsView({ onSelectStudent }) {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('all');
  const [semester, setSemester] = useState('all');
  const [tier, setTier] = useState('all');
  const [sortField, setSortField] = useState('final_score');
  const [sortOrder, setSortOrder] = useState('DESC');

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      const res = await api.getStudents({
        branch,
        semester,
        tier,
        search,
        sort: sortField,
        order: sortOrder
      });
      setStudents(res.data || []);
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [branch, semester, tier, sortField, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStudents();
  };

  // Export Filtered Table to CSV
  const handleExportCsv = () => {
    if (!students || students.length === 0) return;

    const headers = ['Roll/PRN', 'Name', 'Branch', 'Semester', 'Risk Tier', 'Risk Score', 'Avg Attendance %', 'Active Backlogs', 'Fee Overdue Days', 'Counselling Status', 'Assigned Mentor'];
    const rows = students.map(s => [
      s.student_id,
      `"${s.name}"`,
      `"${s.branch}"`,
      s.semester,
      s.final_tier,
      s.final_score,
      s.avg_attendance,
      s.active_backlogs,
      s.max_fee_overdue,
      s.counselling_status || 'Pending',
      `"${s.mentor_name || 'N/A'}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TSEC_Student_Risk_Roster_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const criticalCount = students.filter(s => s.final_tier === 'Critical').length;
  const highCount = students.filter(s => s.final_tier === 'High').length;
  const medCount = students.filter(s => s.final_tier === 'Medium').length;
  const lowCount = students.filter(s => s.final_tier === 'Low').length;

  return (
    <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">
            Student Telemetry Directory
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, and inspect AI risk assessments across all departments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Summary Badges */}
      <div className="flex items-center gap-2.5 flex-wrap text-xs">
        <span className="font-semibold text-slate-500 dark:text-slate-400">Directory Overview:</span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-medium">
          Total: {students.length}
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/60 font-mono font-bold">
          🔴 Critical: {criticalCount}
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-900/60 font-mono font-bold">
          🟠 High: {highCount}
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/60 font-mono font-bold">
          🟡 Medium: {medCount}
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/60 font-mono font-bold">
          🟢 Low: {lowCount}
        </span>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by name or Roll No (e.g. TSEC2023...)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-teal-500 transition-all"
            />
          </form>

          {/* Branch Filter */}
          <div>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
            >
              <option value="all">All Departments</option>
              <option value="Computer Engineering">Computer Engineering</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Electronics & Telecommunication">Electronics & Telecom (EXTC)</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
            </select>
          </div>

          {/* Semester Filter */}
          <div>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
            >
              <option value="all">All Semesters</option>
              <option value="3">Semester 3</option>
              <option value="4">Semester 4</option>
              <option value="5">Semester 5</option>
              <option value="6">Semester 6</option>
              <option value="7">Semester 7</option>
            </select>
          </div>

          {/* Risk Tier Filter */}
          <div>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
            >
              <option value="all">All Risk Tiers</option>
              <option value="Critical">🔴 Critical Only</option>
              <option value="High">🟠 High Only</option>
              <option value="Medium">🟡 Medium Only</option>
              <option value="Low">🟢 Low Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Student Data Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 rounded-full border-3 border-teal-500 border-t-transparent animate-spin" />
            <p className="text-xs text-slate-500">Loading student directory...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <Users className="w-8 h-8 mx-auto text-slate-400" />
            <p className="font-semibold text-sm">No students match the current filters.</p>
            <p className="text-xs text-slate-400">Try resetting search or adjusting department/tier criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-6">Student</th>
                  <th className="py-3.5 px-4">Department & Sem</th>
                  <th className="py-3.5 px-4">
                    <button
                      onClick={() => {
                        setSortField('final_score');
                        setSortOrder(sortOrder === 'DESC' ? 'ASC' : 'DESC');
                      }}
                      className="flex items-center gap-1 hover:text-teal-600 font-semibold cursor-pointer"
                    >
                      <span>Risk Assessment</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      onClick={() => {
                        setSortField('avg_attendance');
                        setSortOrder(sortOrder === 'DESC' ? 'ASC' : 'DESC');
                      }}
                      className="flex items-center gap-1 hover:text-teal-600 font-semibold cursor-pointer"
                    >
                      <span>Attendance</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">Backlogs</th>
                  <th className="py-3.5 px-4">Fee Status</th>
                  <th className="py-3.5 px-4">Mentor Intervention</th>
                  <th className="py-3.5 px-6 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {students.map(student => (
                  <tr
                    key={student.student_id}
                    onClick={() => onSelectStudent(student.student_id)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-xs">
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

                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{student.branch}</p>
                      <p className="text-slate-400">Semester {student.semester}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <RiskBadge tier={student.final_tier} score={student.final_score} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 font-mono text-xs">
                      <span className={student.avg_attendance < 65 ? 'text-rose-600 font-bold' : 'text-slate-700 dark:text-slate-300'}>
                        {student.avg_attendance}%
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-xs font-mono">
                      {student.active_backlogs > 0 ? (
                        <span className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 font-bold">
                          {student.active_backlogs} Sub
                        </span>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs">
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

                    <td className="py-3.5 px-4">
                      <StatusBadge status={student.counselling_status} size="sm" />
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectStudent(student.student_id);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-700"
                      >
                        <span>Profile</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
