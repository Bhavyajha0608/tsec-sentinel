import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Cloud, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  X, 
  Key, 
  Link, 
  Send, 
  ExternalLink,
  Copy,
  Layers
} from 'lucide-react';
import { api } from '../../services/api';
import confetti from 'canvas-confetti';

export function SupabaseModal({ isOpen, onClose }) {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [status, setStatus] = useState(null);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);

  const checkStatus = async () => {
    setTesting(true);
    try {
      const res = await api.getSupabaseStatus();
      setStatus(res);
    } catch (err) {
      console.error('Status check failed:', err);
    } finally {
      setTesting(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      checkStatus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!url || !key) return;
    setTesting(true);
    try {
      const res = await api.saveSupabaseConfig(url, key);
      alert('✓ Supabase credentials saved and tested.');
      await checkStatus();
    } catch (err) {
      alert('Save failed: ' + err.message);
    } finally {
      setTesting(false);
    }
  };

  const handleSyncToSupabase = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await api.syncToSupabase();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      setSyncResult(res);
      await checkStatus();
    } catch (err) {
      alert('Sync failed: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-900 to-tsec-navy text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shadow-sm">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base">Supabase Cloud PostgreSQL</h3>
              <p className="text-[11px] text-emerald-200">Connect & Sync TSEC Sentinel Data</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Status Indicator */}
          <div className={`p-4 rounded-2xl border flex items-start space-x-3 ${
            status?.testResult?.connected
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : status?.configured
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
          }`}>
            {status?.testResult?.connected ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            )}
            <div className="text-xs leading-relaxed flex-1">
              <p className="font-bold">
                {status?.testResult?.connected ? 'Supabase Connected & Active' : 'Supabase Not Connected'}
              </p>
              <p className="text-[11px] opacity-80 mt-0.5">
                {status?.testResult?.message || (status?.configured ? 'Testing connection...' : 'Enter your Supabase project URL and API key below to link cloud PostgreSQL.')}
              </p>
            </div>

            <button
              onClick={checkStatus}
              disabled={testing}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
              title="Refresh connection status"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Sync Button & Summary */}
          {status?.testResult?.connected && (
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-800 dark:text-white uppercase tracking-wider">
                    Cloud Database Sync
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Push all 150 student profiles, attendance, test scores, backlogs, fee records, and risk scores to Supabase.
                  </p>
                </div>

                <button
                  onClick={handleSyncToSupabase}
                  disabled={syncing}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all flex items-center space-x-1.5 flex-shrink-0"
                >
                  <Cloud className={`w-3.5 h-3.5 ${syncing ? 'animate-bounce' : ''}`} />
                  <span>{syncing ? 'Syncing...' : 'Sync All Data to Supabase'}</span>
                </button>
              </div>

              {syncResult && (
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-800 dark:text-emerald-300 font-medium">
                  ✓ {syncResult.message} (Synced {syncResult.summary.students} students, {syncResult.summary.attendance} attendance records, {syncResult.summary.marks} marks).
                </div>
              )}
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <h4 className="font-bold text-xs text-slate-800 dark:text-white uppercase tracking-wider">
              Supabase Project Credentials
            </h4>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Project URL (SUPABASE_URL)
              </label>
              <div className="relative">
                <Link className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://xyzprojectref.supabase.co"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 dark:text-white focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                API Key / Service Role Key (SUPABASE_KEY)
              </label>
              <div className="relative">
                <Key className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 dark:text-white focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={testing}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-tsec-navy hover:bg-tsec-lightNavy text-white shadow-sm transition-colors flex items-center justify-center space-x-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{testing ? 'Testing & Saving...' : 'Save & Test Connection'}</span>
            </button>
          </form>

          {/* Quick Setup Instructions */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center">
              <Layers className="w-3.5 h-3.5 text-teal-500 mr-1.5" />
              How to get your Supabase credentials:
            </p>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              <li>Open your project on <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-teal-600 underline font-semibold">supabase.com/dashboard</a>.</li>
              <li>Go to <strong>Project Settings ➔ API</strong> and copy the <strong>Project URL</strong> and <strong>anon / public key</strong>.</li>
              <li>Open the <strong>SQL Editor</strong> in Supabase and run the provided <code className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono text-[10px]">supabase_schema.sql</code> to create all PostgreSQL tables.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
