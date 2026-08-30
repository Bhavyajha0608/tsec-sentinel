export const RISK_TIERS = {
  Low: {
    label: 'Low Risk',
    color: '#15803D',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    border: 'border-emerald-200 dark:border-emerald-800/50',
    text: 'text-emerald-800 dark:text-emerald-300',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    dot: 'bg-emerald-600',
    icon: 'ShieldCheck',
    description: 'Student is academically consistent and on track.'
  },
  Medium: {
    label: 'Medium Risk',
    color: '#B45309',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    border: 'border-amber-200 dark:border-amber-800/50',
    text: 'text-amber-800 dark:text-amber-300',
    badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    dot: 'bg-amber-600',
    icon: 'AlertCircle',
    description: 'Moderate warning flags detected; monitor weekly attendance.'
  },
  High: {
    label: 'High Risk',
    color: '#C2410C',
    bg: 'bg-orange-50 dark:bg-orange-950/30',
    border: 'border-orange-200 dark:border-orange-800/50',
    text: 'text-orange-800 dark:text-orange-300',
    badge: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
    dot: 'bg-orange-600',
    icon: 'AlertTriangle',
    description: 'Significant risk detected; proactive mentor engagement recommended.'
  },
  Critical: {
    label: 'Critical Risk',
    color: '#B91C1C',
    bg: 'bg-rose-50 dark:bg-rose-950/30',
    border: 'border-rose-200 dark:border-rose-800/50',
    text: 'text-rose-800 dark:text-rose-300',
    badge: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
    dot: 'bg-rose-600',
    icon: 'Flame',
    description: 'Immediate dropout hazard; urgent counselling & guardian outreach scheduled.'
  }
};

export function getTierConfig(tier) {
  return RISK_TIERS[tier] || RISK_TIERS.Low;
}

export function getRiskColor(score) {
  if (score > 75) return '#B91C1C';
  if (score > 55) return '#C2410C';
  if (score > 30) return '#B45309';
  return '#15803D';
}
