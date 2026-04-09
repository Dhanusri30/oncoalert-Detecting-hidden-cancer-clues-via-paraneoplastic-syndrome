import { cn } from '@/lib/utils';
import type { RiskLevel } from '@/types/patient';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

interface RiskBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

const config: Record<RiskLevel, { label: string; icon: typeof ShieldCheck; bgClass: string; textClass: string }> = {
  low: {
    label: 'Low Risk',
    icon: ShieldCheck,
    bgClass: 'bg-risk-low-bg',
    textClass: 'text-risk-low',
  },
  moderate: {
    label: 'Moderate Risk',
    icon: ShieldAlert,
    bgClass: 'bg-risk-moderate-bg',
    textClass: 'text-risk-moderate',
  },
  high: {
    label: 'High Risk',
    icon: ShieldX,
    bgClass: 'bg-risk-high-bg',
    textClass: 'text-risk-high',
  },
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-3 py-1 text-sm gap-1.5',
  lg: 'px-4 py-1.5 text-base gap-2',
};

const iconSizes = {
  sm: 12,
  md: 14,
  lg: 18,
};

export default function RiskBadge({ level, size = 'md', showIcon = true, className }: RiskBadgeProps) {
  const { label, icon: Icon, bgClass, textClass } = config[level];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-semibold',
        bgClass,
        textClass,
        sizeClasses[size],
        level === 'high' && 'animate-pulse-alert',
        className
      )}
    >
      {showIcon && <Icon size={iconSizes[size]} />}
      {label}
    </span>
  );
}
