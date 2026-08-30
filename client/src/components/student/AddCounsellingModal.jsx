import React, { useState } from 'react';
import { X, Send, UserCheck } from 'lucide-react';
import { api } from '../../services/api';

export function AddCounsellingModal({ isOpen, onClose, student, onLogAdded }) {
  const [status, setStatus] = useState('Contacted');
  const [note, setNote] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;

    setSubmitting(true);
    try {
      await api.addCounsellingLog({
        student_id: student.student_id,
        note: note.trim(),
        status,
        action_plan: actionPlan.trim() || 'Follow-up scheduled'
      });
      if (onLogAdded) onLogAdded();
      onClose();
    } catch (err) {
      alert('Failed to save log: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95">
        <div className="p-4 bg-tsec-navy text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-teal-400" />
            <h3 className="font-bold text-sm">Log Mentor Counselling Session</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Student</span>
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              {student.name} ({student.student_id}) — {student.branch}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Counselling Status Update
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-teal-500 dark:text-white"
            >
              <option value="Contacted">Contacted (Initial outreach completed)</option>
              <option value="Scheduled">Scheduled (Meeting arranged with Parent/HOD)</option>
              <option value="Resolved">Resolved (Remedial plan agreed & on track)</option>
              <option value="Flagged">Flagged (Unresponsive / Escalation needed)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Intervention Notes & Observations *
            </label>
            <textarea
              required
              rows="3"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="E.g., Discussed low attendance in Maths; student cited commuting hardship. Agreed to attend morning tutorial sessions..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-teal-500 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Action Plan / Next Steps
            </label>
            <input
              type="text"
              value={actionPlan}
              onChange={(e) => setActionPlan(e.target.value)}
              placeholder="E.g., Bi-weekly attendance check; mentor check-in on Friday"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-teal-500 dark:text-white"
            />
          </div>

          <div className="pt-2 flex items-center justify-end space-x-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-tsec-teal hover:bg-tsec-tealHover text-white shadow-sm transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Saving...' : 'Record Session'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
