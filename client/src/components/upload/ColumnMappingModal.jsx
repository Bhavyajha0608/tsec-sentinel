import React, { useState, useEffect } from 'react';
import { X, Check, ArrowRight, Table, Sparkles, Layers, Zap } from 'lucide-react';

export function ColumnMappingModal({ isOpen, onClose, previewData, onConfirm, onDirectFuse, dataType }) {
  if (!isOpen || !previewData) return null;

  const { headers, sampleRows, suggestedMapping, totalRows, fileName, detectedStreams, inferredType } = previewData;
  const [mapping, setMapping] = useState(suggestedMapping || {});

  useEffect(() => {
    if (suggestedMapping) {
      setMapping(suggestedMapping);
    }
  }, [suggestedMapping]);

  const effectiveType = dataType === 'auto' || dataType === 'master' ? (inferredType || 'master') : dataType;

  const ALL_FIELDS = [
    { key: 'student_id', label: 'Student Roll No / PRN *', stream: 'Core', required: true },
    { key: 'name', label: 'Student Name', stream: 'Core', required: false },
    { key: 'branch', label: 'Department / Branch', stream: 'Core', required: false },
    { key: 'semester', label: 'Semester (e.g. 3, 5, 7)', stream: 'Core', required: false },
    { key: 'attendance_percent', label: 'Attendance Percentage (%)', stream: 'Attendance', required: false },
    { key: 'month', label: 'Month / Academic Period', stream: 'Attendance', required: false },
    { key: 'marks_obtained', label: 'Assessment Marks Scored', stream: 'Marks', required: false },
    { key: 'subject', label: 'Subject / Course Title', stream: 'Marks & KT', required: false },
    { key: 'test_name', label: 'Test / Exam Title', stream: 'Marks', required: false },
    { key: 'max_marks', label: 'Max Marks (Default 100)', stream: 'Marks', required: false },
    { key: 'attempt_number', label: 'KT Attempt Count / Backlogs', stream: 'Backlogs', required: false },
    { key: 'status', label: 'Backlog Status (Fail/Pending)', stream: 'Backlogs', required: false },
    { key: 'amount_due', label: 'Tuition Fee Amount Due (₹)', stream: 'Fees', required: false },
    { key: 'days_overdue', label: 'Fee Days Overdue', stream: 'Fees', required: false },
    { key: 'due_date', label: 'Fee Due Date', stream: 'Fees', required: false },
    { key: 'guardian_name', label: 'Parent / Guardian Name', stream: 'Guardian', required: false },
    { key: 'guardian_phone', label: 'Guardian Phone Number', stream: 'Guardian', required: false }
  ];

  // If specific stream selected, filter fields; otherwise show all
  const fields = effectiveType === 'attendance'
    ? ALL_FIELDS.filter(f => ['student_id', 'name', 'branch', 'semester', 'attendance_percent', 'month'].includes(f.key))
    : effectiveType === 'marks'
    ? ALL_FIELDS.filter(f => ['student_id', 'name', 'branch', 'subject', 'marks_obtained', 'test_name', 'max_marks'].includes(f.key))
    : effectiveType === 'attempts'
    ? ALL_FIELDS.filter(f => ['student_id', 'name', 'subject', 'attempt_number', 'status', 'semester'].includes(f.key))
    : effectiveType === 'fees'
    ? ALL_FIELDS.filter(f => ['student_id', 'name', 'amount_due', 'days_overdue', 'due_date'].includes(f.key))
    : ALL_FIELDS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-tsec-navy to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Verify Spreadsheet Schema & Column Mappings</h3>
              <p className="text-xs text-teal-200">
                {fileName} • {totalRows} rows parsed {detectedStreams?.length ? `• Detected: ${detectedStreams.join(', ')}` : ''}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Detected streams badge bar */}
          <div className="p-3.5 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 text-teal-800 dark:text-teal-200">
              <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
              <span className="font-medium">
                AI Header Matcher auto-detected {Object.keys(mapping).length} columns. Confirm or adjust below:
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full font-mono text-[10px] bg-teal-200 dark:bg-teal-800 text-teal-900 dark:text-teal-100 font-bold uppercase">
              {effectiveType}
            </span>
          </div>

          {/* Column Mapping Grid */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-3">
              1. Map Columns to Unified Student Schema
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {fields.map((f) => (
                <div key={f.key} className={`p-3 rounded-2xl border transition-all ${
                  mapping[f.key]
                    ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-300 dark:border-teal-800'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">
                      {f.label}
                    </label>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 font-mono">
                      {f.stream}
                    </span>
                  </div>
                  <select
                    value={mapping[f.key] || ''}
                    onChange={(e) => setMapping({ ...mapping, [f.key]: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-700 dark:text-white focus:outline-none focus:border-teal-500 font-medium"
                  >
                    <option value="">-- Ignore / Not in file --</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>
                        {h} {sampleRows[0] && sampleRows[0][h] ? `(${sampleRows[0][h]})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Raw File Sample Preview Table */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <Table className="w-3.5 h-3.5 text-teal-500" />
              <span>2. Raw File Sample Preview (First 5 Rows)</span>
            </h4>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                  <tr>
                    {headers.map((h) => (
                      <th key={h} className="p-2.5 border-b border-slate-200 dark:border-slate-700 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {sampleRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {headers.map((h) => (
                        <td key={h} className="p-2.5 text-slate-600 dark:text-slate-300 truncate max-w-[140px] whitespace-nowrap">
                          {String(row[h] !== undefined ? row[h] : '-')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="p-5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              onClick={() => onConfirm(mapping)}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white transition-colors"
            >
              Save for Multi-Stream Batch
            </button>

            {onDirectFuse && (
              <button
                onClick={() => onDirectFuse(mapping)}
                className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-teal-500 to-teal-400 hover:from-teal-400 hover:to-teal-300 text-slate-950 shadow-md shadow-teal-500/20 transition-all transform active:scale-98"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Ingest & Compute Risk Now</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
