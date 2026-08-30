import React, { useRef } from 'react';
import { Upload, FileSpreadsheet, Download, CheckCircle, Zap } from 'lucide-react';

export function DropZone({ 
  title, 
  subtitle, 
  dataType, 
  icon: Icon = FileSpreadsheet, 
  onFileSelected, 
  onDirectIngest,
  selectedFile, 
  isUploaded 
}) {
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelected(dataType, e.dataTransfer.files[0]);
    }
  };

  const handleDownloadSample = (e) => {
    e.stopPropagation();
    window.open(`/api/samples/${dataType}`, '_blank');
  };

  const handleIngestClick = (e) => {
    e.stopPropagation();
    if (onDirectIngest && selectedFile) {
      onDirectIngest(dataType, selectedFile);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`relative p-6 rounded-3xl border-2 border-dashed cursor-pointer transition-all duration-200 group flex flex-col justify-between ${
        isUploaded
          ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/20'
          : selectedFile
          ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/25'
          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-500 dark:hover:border-teal-400 hover:bg-slate-50/60'
      }`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onFileSelected(dataType, e.target.files[0]);
          }
        }}
        accept=".csv, .xlsx, .xls"
        className="hidden"
      />

      <div>
        <div className="flex items-center justify-between mb-3">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${
            isUploaded
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
              : selectedFile
              ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-teal-50 dark:group-hover:bg-teal-950 group-hover:text-teal-600'
          }`}>
            {isUploaded ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
          </div>

          <div className="flex items-center space-x-2">
            {selectedFile && !isUploaded && onDirectIngest && (
              <button
                type="button"
                onClick={handleIngestClick}
                className="flex items-center space-x-1 px-3 py-1 text-xs font-bold rounded-xl bg-teal-500 hover:bg-teal-600 text-slate-950 shadow-sm transition-all"
                title="Ingest this file immediately"
              >
                <Zap className="w-3 h-3 fill-current" />
                <span>Ingest</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadSample}
              className="flex items-center space-x-1 px-2.5 py-1 text-[11px] font-medium rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              title="Download CSV template"
            >
              <Download className="w-3 h-3 mr-1" /> Template
            </button>
          </div>
        </div>

        <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-1">
          {title}
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
          {subtitle}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
        {selectedFile ? (
          <span className="font-semibold text-teal-600 dark:text-teal-400 truncate max-w-[180px]">
            📄 {selectedFile.name}
          </span>
        ) : (
          <span className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 flex items-center">
            <Upload className="w-3.5 h-3.5 mr-1" /> Drop CSV or XLSX here
          </span>
        )}
        <span className="text-[10px] text-slate-400 uppercase font-mono">
          {isUploaded ? '✓ Ingested' : selectedFile ? `${Math.round(selectedFile.size / 1024)} KB` : 'Ready'}
        </span>
      </div>
    </div>
  );
}
