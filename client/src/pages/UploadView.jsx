import React, { useState } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertCircle,
  BrainCircuit,
  ArrowRight,
  Database,
  Layers,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { FusionModal } from '../components/FusionModal';

export function UploadView({ onFusionComplete }) {
  const [selectedFiles, setSelectedFiles] = useState({
    attendance: null,
    marks: null,
    attempts: null,
    fees: null
  });

  const [previews, setPreviews] = useState({});
  const [isUploading, setIsUploading] = useState(false);
  const [showFusionModal, setShowFusionModal] = useState(false);
  const [fusionSummary, setFusionSummary] = useState('');
  const [uploadError, setUploadError] = useState(null);

  const handleFileChange = async (type, file) => {
    if (!file) return;

    setSelectedFiles(prev => ({ ...prev, [type]: file }));
    try {
      const previewData = await api.previewUpload(file);
      setPreviews(prev => ({ ...prev, [type]: previewData }));
    } catch (err) {
      console.error('Preview error:', err);
    }
  };

  const handleDownloadTemplate = (type) => {
    window.location.href = `/api/upload/templates/${type}`;
  };

  const handleFuseAndAnalyze = async () => {
    const uploadedTypes = Object.keys(selectedFiles).filter(k => selectedFiles[k] !== null);
    if (uploadedTypes.length === 0) {
      setUploadError('Please select at least one spreadsheet to fuse and analyze.');
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    try {
      let totalInserted = 0;
      for (const type of uploadedTypes) {
        const file = selectedFiles[type];
        const res = await api.uploadSpreadsheet(type, file);
        totalInserted += (res.insertedRecords || 0);
      }

      setFusionSummary(`Fused ${totalInserted} records across ${uploadedTypes.length} spreadsheet stream(s). Recalculated composite AI risk scores and updated mentor alert registers.`);
      setShowFusionModal(true);
    } catch (err) {
      console.error('Upload & fusion error:', err);
      setUploadError(err.message || 'Failed to fuse spreadsheets');
    } finally {
      setIsUploading(false);
    }
  };

  const uploadCards = [
    {
      type: 'attendance',
      title: '1. Monthly Attendance Sheet',
      description: 'Ingests monthly attendance % by student PRN/Roll No.',
      expectedColumns: 'student_id, month, attendance_percent'
    },
    {
      type: 'marks',
      title: '2. Internal Test Marks',
      description: 'Ingests Term Tests 1, 2, 3 scores and max marks.',
      expectedColumns: 'student_id, subject, test_name, marks_obtained, max_marks'
    },
    {
      type: 'attempts',
      title: '3. Backlog & Attempt Register',
      description: 'Ingests re-attempts, KT backlog history, and exam results.',
      expectedColumns: 'student_id, subject, attempt_number, status, semester'
    },
    {
      type: 'fees',
      title: '4. Fee Payments & Accounts',
      description: 'Ingests tuition amounts due, payment delays, and overdue days.',
      expectedColumns: 'student_id, amount_due, due_date, paid_date, days_overdue'
    }
  ];

  return (
    <div className="p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-bold text-xs">
          <Database className="w-4 h-4" />
          <span>Multi-Source Spreadsheet Ingestion Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight mt-1">
          Ingest & Fuse Departmental Spreadsheets
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
          TSEC departments often maintain attendance, exam scores, backlogs, and fee records in isolated Excel files. Upload any or all 4 files below — our fuzzy schema mapper unifies them into composite student risk profiles.
        </p>
      </div>

      {uploadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900 flex items-center gap-3 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* 4 Drag & Drop Zones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {uploadCards.map(card => {
          const file = selectedFiles[card.type];
          const preview = previews[card.type];

          return (
            <div
              key={card.type}
              className={`rounded-2xl border p-6 transition-all flex flex-col justify-between ${
                file
                  ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-300 dark:border-teal-800/80 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <FileSpreadsheet className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
                        {card.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {card.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownloadTemplate(card.type)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Download Sample CSV Template"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 font-mono">
                  Columns: {card.expectedColumns}
                </div>
              </div>

              {/* Upload Drop Area */}
              <div className="mt-5">
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-teal-500 dark:hover:border-teal-400 rounded-xl p-4 cursor-pointer transition-colors text-center bg-slate-50/50 dark:bg-slate-800/30">
                  <UploadCloud className="w-6 h-6 text-slate-400 mb-1" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {file ? file.name : 'Click to select CSV / XLSX'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    {file ? `${(file.size / 1024).toFixed(1)} KB • Ready to fuse` : 'Supports fuzzy column matching'}
                  </span>
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={(e) => handleFileChange(card.type, e.target.files[0])}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Preview Rows Pill */}
              {preview && (
                <div className="mt-3 text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Parsed {preview.totalRows} valid rows ({preview.headers.join(', ')})</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Fuse & Analyze Trigger Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-teal-400 font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Automated AI Pipeline</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold font-heading mt-1">
            Fuse Telemetry & Recompute Risk Tiers
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            Executes multi-sheet joins on Roll No / PRN, computes attendance penalties, backlog impacts, marks trends, runs the ML model, and updates alert notifications.
          </p>
        </div>

        <button
          onClick={handleFuseAndAnalyze}
          disabled={isUploading}
          className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-extrabold text-sm shadow-xl shadow-teal-500/25 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 shrink-0"
        >
          <BrainCircuit className="w-5 h-5" />
          <span>{isUploading ? 'Fusing Telemetry...' : 'Fuse & Analyze Telemetry'}</span>
        </button>
      </div>

      {/* Multi-Step Fusion Progress Modal */}
      <FusionModal
        isOpen={showFusionModal}
        onClose={() => setShowFusionModal(false)}
        summary={fusionSummary}
        onComplete={onFusionComplete}
      />
    </div>
  );
}
