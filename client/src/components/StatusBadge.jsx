import React from 'react';
import { Clock, CheckCircle2, Calendar, AlertOctagon } from 'lucide-react';

export function StatusBadge({ status, size = 'sm' }) {
  const configs = {
    Flagged: {
      bg: 'bg-rose-100/80 text-rose-800 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
      icon: AlertOctagon,
      label: 'Flagged'
    },
    Contacted: {
      bg: 'bg-amber-100/80 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
      icon: Clock,
      label: 'Contacted'
    },
    Scheduled: {
      bg: 'bg-blue-100/80 text-blue-800 border-blue-300 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
      icon: Calendar,
      label: 'Counselling Scheduled'
    },
    Resolved: {
      bg: 'bg-emerald-100/80 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
      icon: CheckCircle2,
      label: 'Resolved'
    }
  };

  const config = configs[status] || {
    bg: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    icon: Clock,
    label: status || 'Pending Review'
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'
      } ${config.bg}`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{config.label}</span>
    </span>
  );
}
