import React, { useState, useEffect } from 'react';
import { CheckCircle, Loader2, Sparkles, Database, BrainCircuit, ShieldAlert, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

export function FusionModal({ isOpen, onClose, summary, onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { label: 'Normalizing disparate Excel/CSV spreadsheets...', icon: Database },
    { label: 'Fusing 4 data streams across Roll No & PRN...', icon: BrainCircuit },
    { label: 'Applying configurable Institutional Rule Engine...', icon: ShieldAlert },
    { label: 'Computing ML logistic probability & SHAP vectors...', icon: Sparkles },
    { label: 'Evaluating High/Critical risk triggers & alerts...', icon: CheckCircle }
  ];

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(0);
      return;
    }

    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch (e) {
            // Ignore confetti fallback
          }
          return prev;
        }
      });
    }, 600);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const isDone = currentStep === steps.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
            <BrainCircuit className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
              TSEC Sentinel Data Fusion Engine
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Multi-source academic telemetry analysis
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3.5">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isFinished = idx < currentStep || (idx === steps.length - 1 && isDone);
            const isCurrent = idx === currentStep && !isDone;

            return (
              <div
                key={idx}
                className={`flex items-center gap-3 p-3 rounded-xl border text-sm transition-all duration-300 ${
                  isFinished
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                    : isCurrent
                    ? 'bg-teal-50/80 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800/60 text-teal-900 dark:text-teal-200 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                }`}
              >
                <div className="shrink-0">
                  {isFinished ? (
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : isCurrent ? (
                    <Loader2 className="w-4 h-4 text-teal-600 dark:text-teal-400 animate-spin" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                <span className="font-medium">{step.label}</span>
              </div>
            );
          })}
        </div>

        {isDone && (
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3 animate-in fade-in duration-300">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-700 dark:text-slate-300 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white flex items-center justify-between">
                <span>Fusion Analysis Complete</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono">100% Synced</span>
              </div>
              <p>
                {summary || 'All student records synchronized, explainability factors computed, and early-warning alerts dispatched.'}
              </p>
            </div>

            <button
              onClick={() => {
                onClose();
                if (onComplete) onComplete();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>View Updated Dashboard</span>
              <CheckCircle className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
