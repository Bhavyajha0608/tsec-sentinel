import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Cpu,
  Layers,
  Download,
  Users,
  ShieldCheck,
  TrendingUp,
  FileCheck2,
  Zap,
  BarChart3,
  LayoutDashboard
} from 'lucide-react';
import { DropZone } from '../components/upload/DropZone';
import { ColumnMappingModal } from '../components/upload/ColumnMappingModal';
import { FusionLoadingAnimation } from '../components/upload/FusionLoadingAnimation';
import { api } from '../services/api';
import { useData } from '../contexts/DataContext';
import confetti from 'canvas-confetti';

export function UploadDataPage() {
  const navigate = useNavigate();
  const { triggerDataRefresh } = useData();

  const [files, setFiles] = useState({
    master: null,
    attendance: null,
    marks: null,
    attempts: null,
    fees: null
  });

  const [uploadedStatus, setUploadedStatus] = useState({
    master: false,
    attendance: false,
    marks: false,
    attempts: false,
    fees: false
  });

  const [previewData, setPreviewData] = useState(null);
  const [activeMappingType, setActiveMappingType] = useState(null);
  const [activeFile, setActiveFile] = useState(null);
  const [customMappings, setCustomMappings] = useState({});
  const [isFusing, setIsFusing] = useState(false);
  const [fusionStep, setFusionStep] = useState(1);
  const [fusionResult, setFusionResult] = useState(null);

  const handleFileSelect = async (dataType, file) => {
    setFiles(prev => ({ ...prev, [dataType]: file }));
    setActiveFile(file);
    setActiveMappingType(dataType);

    // Request preview for column mapping
    const formData = new FormData();
    formData.append('file', file);
    formData.append('dataType', dataType);

    try {
      const preview = await api.previewUpload(formData);
      setPreviewData(preview);
    } catch (err) {
      alert('Error reading spreadsheet: ' + err.message);
    }
  };

  const handleConfirmMapping = (mapping) => {
    if (activeMappingType) {
      setCustomMappings(prev => ({ ...prev, [activeMappingType]: mapping }));
      setUploadedStatus(prev => ({ ...prev, [activeMappingType]: true }));
    }
    setPreviewData(null);
    setActiveMappingType(null);
    setActiveFile(null);
  };

  const handleDirectFuse = async (mapping) => {
    if (!activeFile) return;
    const currentFile = activeFile;
    const currentType = activeMappingType || 'auto';

    setPreviewData(null);
    setIsFusing(true);
    setFusionStep(1);

    try {
      setTimeout(() => setFusionStep(2), 600);
      setTimeout(() => setFusionStep(3), 1300);
      setTimeout(() => setFusionStep(4), 1900);

      const formData = new FormData();
      formData.append('file', currentFile);
      formData.append('dataType', currentType);
      if (mapping) {
        formData.append('mapping', JSON.stringify(mapping));
      }

      const res = await api.fuseUpload(formData);
      await new Promise(r => setTimeout(r, 2200));

      confetti({
        particleCount: 130,
        spread: 80,
        origin: { y: 0.6 }
      });

      setUploadedStatus(prev => ({ ...prev, [currentType]: true }));
      setFusionResult(res);
      
      // Globally trigger immediate auto-refresh across Dashboard, Student Matrix & Analytics
      triggerDataRefresh();
    } catch (err) {
      alert('Data Ingestion Error: ' + err.message);
    } finally {
      setIsFusing(false);
      setActiveFile(null);
      setActiveMappingType(null);
    }
  };

  const handleFuseAll = async () => {
    const selectedKeys = Object.keys(files).filter(k => files[k]);
    if (selectedKeys.length === 0) {
      alert('Please select or drop at least one spreadsheet (e.g. Universal Master Sheet, Attendance, or Marks) to fuse.');
      return;
    }

    setIsFusing(true);
    setFusionStep(1);

    try {
      setTimeout(() => setFusionStep(2), 700);
      setTimeout(() => setFusionStep(3), 1500);
      setTimeout(() => setFusionStep(4), 2200);

      let lastResult = null;
      for (const k of selectedKeys) {
        const formData = new FormData();
        formData.append('file', files[k]);
        formData.append('dataType', k);
        if (customMappings[k]) {
          formData.append('mapping', JSON.stringify(customMappings[k]));
        }
        lastResult = await api.fuseUpload(formData);
        setUploadedStatus(prev => ({ ...prev, [k]: true }));
      }

      await new Promise(r => setTimeout(r, 2600));

      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });

      setFusionResult(lastResult);
      
      // Globally trigger immediate auto-refresh across Dashboard, Student Matrix & Analytics
      triggerDataRefresh();
    } catch (err) {
      alert('Fusion error: ' + err.message);
    } finally {
      setIsFusing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-white border border-[#ECE7DD] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold mb-2">
            <Layers className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Fuzzy Schema Mapping & Multi-Stream Ingestion</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Spreadsheet Ingestion Engine
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Upload institutional Excel sheets or CSVs. Ingesting new data automatically updates the <strong>Student Risk Matrix</strong>, <strong>Cohort Analytics Heatmaps</strong>, and <strong>Institute Dashboard KPIs</strong> in real time.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              ['master', 'attendance', 'marks', 'attempts', 'fees'].forEach(t => window.open(`/api/samples/${t}`, '_blank'));
            }}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Download All 5 CSV Templates</span>
          </button>
        </div>
      </div>

      {/* Hero Universal Uploader Dropzone */}
      <div className="p-6 rounded-3xl bg-white border-2 border-dashed border-[#D4CBBF] hover:border-[#1E3A5F] transition-all group relative shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1E3A5F] text-white flex items-center justify-center shadow-md flex-shrink-0 group-hover:scale-105 transition-transform">
              <UploadCloud className="w-7 h-7" />
            </div>
            <div>
              <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider mb-1 border border-slate-200">
                ⭐ Universal Multi-Stream Mode
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                Upload Any Student Spreadsheet (Master Roster or Combined Data)
              </h3>
              <p className="text-xs text-slate-500 max-w-xl mt-0.5">
                Drop ANY file here (.CSV or .XLSX). Sentinel will automatically detect all columns (Attendance %, Exam Marks, Backlog Count, Fee Dues) and update the entire institute dataset simultaneously.
              </p>
            </div>
          </div>

          <label className="cursor-pointer px-6 py-3 rounded-2xl bg-[#1E3A5F] hover:bg-[#162D4A] text-white font-extrabold text-xs shadow-md flex items-center space-x-2 transition-all transform active:scale-95 flex-shrink-0">
            <Zap className="w-4 h-4 fill-current text-amber-400" />
            <span>Select File to Ingest</span>
            <input
              type="file"
              accept=".csv, .xlsx, .xls"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelect('auto', e.target.files[0]);
                }
              }}
            />
          </label>
        </div>
      </div>

      {/* 4 Dedicated Departmental Ingestion Zones */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Or Ingest Individual Departmental Streams:
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DropZone
            title="1. Monthly Attendance Sheet"
            subtitle="Monthly student lecture & lab percentage attendance"
            dataType="attendance"
            onFileSelected={handleFileSelect}
            onDirectIngest={(type, f) => handleFileSelect(type, f)}
            selectedFile={files.attendance}
            isUploaded={uploadedStatus.attendance}
          />

          <DropZone
            title="2. Assessment & Test Marks"
            subtitle="Internal unit test (UT1, UT2) and semester prelim scores"
            dataType="marks"
            onFileSelected={handleFileSelect}
            onDirectIngest={(type, f) => handleFileSelect(type, f)}
            selectedFile={files.marks}
            isUploaded={uploadedStatus.marks}
          />

          <DropZone
            title="3. KT & Backlog Attempt History"
            subtitle="Record of failed subjects, re-attempts, and backlog statuses"
            dataType="attempts"
            onFileSelected={handleFileSelect}
            onDirectIngest={(type, f) => handleFileSelect(type, f)}
            selectedFile={files.attempts}
            isUploaded={uploadedStatus.attempts}
          />

          <DropZone
            title="4. Term Fee Payment Records"
            subtitle="Outstanding tuition dues, deadlines, and days overdue"
            dataType="fees"
            onFileSelected={handleFileSelect}
            onDirectIngest={(type, f) => handleFileSelect(type, f)}
            selectedFile={files.fees}
            isUploaded={uploadedStatus.fees}
          />
        </div>
      </div>

      {/* Trigger Fusion Action Bar */}
      <div className="p-6 rounded-3xl bg-[#1E3A5F] text-white shadow-md border border-[#162D4A] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-white">
              Batch Fusion & Global Risk Scoring
            </h4>
            <p className="text-xs text-slate-200">
              Synchronizes all selected spreadsheets and immediately pushes fresh calculations to the Dashboard and Matrix.
            </p>
          </div>
        </div>

        <button
          onClick={handleFuseAll}
          className="w-full sm:w-auto px-6 py-3 rounded-xl font-extrabold text-xs bg-white hover:bg-slate-100 text-slate-900 shadow-sm flex items-center justify-center space-x-2 transition-all transform active:scale-98"
        >
          <Sparkles className="w-4 h-4 text-[#1E3A5F]" />
          <span>Fuse Selected Streams</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Post-Fusion Results Breakdown & Instant Navigation Hub */}
      {fusionResult && (
        <div className="p-6 rounded-3xl bg-white border border-[#ECE7DD] shadow-sm animate-in fade-in space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-base text-slate-900">
                  Data Ingestion & Risk Scoring Complete!
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {fusionResult.message}
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Ingestion Counter Chips */}
          {fusionResult.summary && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 font-semibold block">New Students</span>
                <span className="text-base font-extrabold text-slate-900">
                  +{fusionResult.summary.studentsCreated || 0}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 font-semibold block">Attendance Logs</span>
                <span className="text-base font-extrabold text-slate-900">
                  {fusionResult.summary.attendanceCount || 0}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 font-semibold block">Exam Marks</span>
                <span className="text-base font-extrabold text-slate-900">
                  {fusionResult.summary.marksCount || 0}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 font-semibold block">Backlogs Logged</span>
                <span className="text-base font-extrabold text-slate-900">
                  {fusionResult.summary.attemptsCount || 0}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 font-semibold block">Fee Records</span>
                <span className="text-base font-extrabold text-slate-900">
                  {fusionResult.summary.feesCount || 0}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 font-semibold block">Total Monitored</span>
                <span className="text-base font-extrabold text-slate-900">
                  {fusionResult.summary.totalEvaluated || 0}
                </span>
              </div>
            </div>
          )}

          {/* 3 Quick Navigation Action Cards */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-700">
              ⚡ Explore Refreshed System Views:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => navigate('/')}
                className="p-3.5 rounded-2xl bg-white border border-[#ECE7DD] hover:border-slate-400 hover:shadow-sm transition-all flex items-center justify-between text-left group"
              >
                <div>
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <LayoutDashboard className="w-4 h-4 text-[#1E3A5F]" />
                    <span>Institute Dashboard</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">View refreshed KPIs & critical watchlist</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors" />
              </button>

              <button
                onClick={() => navigate('/students')}
                className="p-3.5 rounded-2xl bg-white border border-[#ECE7DD] hover:border-slate-400 hover:shadow-sm transition-all flex items-center justify-between text-left group"
              >
                <div>
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <Users className="w-4 h-4 text-emerald-700" />
                    <span>Student Risk Matrix</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Filter, search & export updated records</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors" />
              </button>

              <button
                onClick={() => navigate('/analytics')}
                className="p-3.5 rounded-2xl bg-white border border-[#ECE7DD] hover:border-slate-400 hover:shadow-sm transition-all flex items-center justify-between text-left group"
              >
                <div>
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <BarChart3 className="w-4 h-4 text-blue-700" />
                    <span>Cohort Analytics</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Examine branch heatmaps & semester curves</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Column Mapping Preview Modal */}
      <ColumnMappingModal
        isOpen={!!previewData}
        onClose={() => {
          setPreviewData(null);
          setActiveMappingType(null);
          setActiveFile(null);
        }}
        previewData={previewData}
        dataType={activeMappingType}
        onConfirm={handleConfirmMapping}
        onDirectFuse={handleDirectFuse}
      />

      {/* Fusion Loading Animation */}
      {isFusing && <FusionLoadingAnimation statusStep={fusionStep} />}
    </div>
  );
}
