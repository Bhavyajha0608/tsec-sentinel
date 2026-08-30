import React from 'react';
import { ShieldCheck, AlertCircle, AlertTriangle, Flame } from 'lucide-react';

export function RiskBadge({ tier, score, size = 'md', showScore = true, className = '' }) {
  const configs = {
    Low: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/60',
      dot: 'bg-emerald-500',
      icon: ShieldCheck,
      label: 'Low Risk'
    },
    Medium: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/60',
      dot: 'bg-amber-500',
      icon: AlertCircle,
      label: 'Medium Risk'
    },
    High: {
      bg: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-800/60',
      dot: 'bg-orange-500',
      icon: AlertTriangle,
      label: 'High Risk'
    },
    Critical: {
      bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800/80 animate-pulse',
      dot: 'bg-rose-500',
      icon: Flame,
      label: 'Critical Risk'
    }
  };

  const config = configs[tier] || configs.Low;
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-xs transition-all ${config.bg} ${sizeClasses[size]} ${className}`}
    >
      <span className={`w-2 h-2 rounded-full ${config.dot}`} />
      <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      <span>{config.label}</span>
      {showScore && score !== undefined && (
        <span className="ml-1 px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/10 text-[11px] font-mono">
          {score}
        </span>
      )}
    </span>
  );
}
