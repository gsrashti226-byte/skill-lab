import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: LucideIcon;
  accent?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
}

const ACCENT_MAP = {
  indigo: 'bg-brand-50 text-brand-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  slate: 'bg-slate-100 text-slate-600',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  helper,
  icon: Icon,
  accent = 'indigo',
}) => {
  return (
    <div className="card p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums truncate">
          {value}
        </p>
        {helper && <p className="mt-1 text-xs text-slate-500 leading-snug">{helper}</p>}
      </div>
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ACCENT_MAP[accent]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
};
