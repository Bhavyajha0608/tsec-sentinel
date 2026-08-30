import React from 'react';
import { Sparkles, Cpu, ShieldCheck, Database, Check } from 'lucide-react';

export function FusionLoadingAnimation({ statusStep = 1 }) {
  const steps = [
    { title: 'Normalizing Disparate Spreadsheets', desc: 'Fuzzy header matching & PRN resolution' },
    { title: 'Cross-Department Data Fusion Layer', desc: 'Joining Attendance + Tests + Backlogs + Fees' },
    { title: 'Hybrid Explainable Risk Engine', desc: 'Computing Rule Penalties + Calibrated Logistic ML' },
    { title: 'Dispatching Predictive Notifications', desc: 'Queuing Mentor & Guardian alerts for critical cases' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-white shadow-2xl">
        {/* Animated Icon */}
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 rounded-2xl bg-teal-500/20 animate-ping"></div>
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-tsec-navy to-teal-500 flex items-center justify-center shadow-xl shadow-teal-500/30">
            <Cpu className="w-10 h-10 text-white animate-pulse" />
          </div>
        </div>

        <h3 className="text-xl font-extrabold tracking-tight mb-2 text-white">
          AI Data Fusion & Analysis Engine
        </h3>
        <p className="text-xs text-slate-400 mb-6">
          Fusing multiple college spreadsheets into unified student risk profiles...
        </p>

        {/* Steps List */}
        <div className="space-y-3 text-left">
          {steps.map((s, idx) => {
            const isDone = statusStep > idx + 1;
            const isCurrent = statusStep === idx + 1;
            return (
              <div
                key={idx}
                className={`p-3 rounded-xl border transition-all flex items-center space-x-3 ${
                  isCurrent
                    ? 'bg-teal-500/15 border-teal-500 text-teal-300'
                    : isDone
                    ? 'bg-slate-800/80 border-slate-700 text-slate-300'
                    : 'bg-slate-900/40 border-slate-800/40 text-slate-600'
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  isDone ? 'bg-teal-500 text-white' : isCurrent ? 'bg-teal-400 text-slate-900 animate-spin' : 'bg-slate-800 text-slate-500'
                }`}>
                  {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold truncate">{s.title}</p>
                  <p className="text-[10px] text-slate-400 truncate">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
