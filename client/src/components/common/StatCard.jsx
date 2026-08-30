import React from 'react';

export function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'navy', badge }) {
  const colorMap = {
    navy: 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white',
    steel: 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white',
    rose: 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white',
    orange: 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white',
    amber: 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white',
    emerald: 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
  };

  const iconBgMap = {
    navy: 'bg-slate-100 dark:bg-slate-800 text-tsec-navy dark:text-slate-200',
    steel: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300',
    rose: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300',
    orange: 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300',
    amber: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
  };

  return (
    <div className={`p-5 rounded-2xl border shadow-sm transition-all hover:shadow-md ${colorMap[color] || colorMap.navy}`}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </span>
        {Icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200/60 dark:border-slate-700/60 ${iconBgMap[color] || iconBgMap.navy}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {value}
        </div>
        {badge && (
          <span className="text-[11px] px-2 py-0.5 rounded-md font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700">
            {badge}
          </span>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-1.5 font-medium">
          {subtitle && <span>{subtitle}</span>}
          {trend && <span className="font-semibold text-emerald-700 dark:text-emerald-400">{trend}</span>}
        </div>
      )}
    </div>
  );
}
