import React from 'react';
import { ShieldCheck, AlertCircle, AlertTriangle, Flame } from 'lucide-react';
import { getTierConfig } from '../../utils/riskColors';

export function RiskBadge({ tier = 'Low', size = 'md', showIcon = true, score }) {
  const config = getTierConfig(tier);

  const iconMap = {
    ShieldCheck: <ShieldCheck className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />,
    AlertCircle: <AlertCircle className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />,
    AlertTriangle: <AlertTriangle className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />,
    Flame: <Flame className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 space-x-1',
    md: 'text-xs px-2.5 py-1 space-x-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 space-x-2 font-semibold'
  };

  return (
    <span className={`inline-flex items-center rounded-full border ${config.badge} ${sizeClasses[size] || sizeClasses.md}`}>
      {showIcon && iconMap[config.icon]}
      <span>{tier} Risk</span>
      {score !== undefined && (
        <span className="opacity-75 font-mono ml-1">({score})</span>
      )}
    </span>
  );
}
