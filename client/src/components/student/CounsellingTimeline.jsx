import React from 'react';
import { Calendar, User, Clock, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

export function CounsellingTimeline({ logs = [], onAddNoteClick }) {
  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold text-base text-slate-800 dark:text-white">
            Mentor Intervention & Counselling Log
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Recorded interactions, status progressions, and remedial roadmaps
          </p>
        </div>
        <button
          onClick={onAddNoteClick}
          className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-tsec-teal hover:bg-tsec-tealHover text-white shadow-sm transition-colors"
        >
          + Add Note / Meeting
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="py-8 text-center text-slate-400 text-xs">
          No counselling interactions recorded yet. Click "Add Note / Meeting" to log an intervention.
        </div>
      ) : (
        <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-6">
          {logs.map((log) => (
            <div key={log.id} className="relative pl-6">
              {/* Dot */}
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-teal-500 border-2 border-white dark:border-slate-900 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {log.mentor_name || 'Academic Mentor'}
                    </span>
                    <StatusBadge status={log.status} />
                  </div>
                  <span className="text-[11px] text-slate-400 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {log.note}
                </p>

                {log.action_plan && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-start space-x-1.5 text-xs text-teal-700 dark:text-teal-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <span>Action Plan: {log.action_plan}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
