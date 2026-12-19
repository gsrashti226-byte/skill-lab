import React from 'react';
import type { DifficultyLevel } from '../../types/pyq';

export const DifficultyBadge: React.FC<{ level: DifficultyLevel }> = ({ level }) => {
  const styles: Record<DifficultyLevel, string> = {
    Easy: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    Medium: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
    Hard: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
  };
  return <span className={`badge ${styles[level]}`}>{level}</span>;
};

export const FrequencyBadge: React.FC<{
  status: 'Hot' | 'Frequent' | 'Moderate' | 'Rare';
}> = ({ status }) => {
  const styles = {
    Hot: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    Frequent: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200',
    Moderate: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
    Rare: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200',
  };
  return <span className={`badge ${styles[status]}`}>{status}</span>;
};

export const RoiBadge: React.FC<{
  category: 'High Yield' | 'Score Booster' | 'Selective' | 'Low Yield';
}> = ({ category }) => {
  const styles = {
    'Score Booster': 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    'High Yield': 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200',
    Selective: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
    'Low Yield': 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200',
  };
  return <span className={`badge ${styles[category]}`}>{category}</span>;
};
