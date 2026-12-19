import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Flame, Repeat, Target } from 'lucide-react';
import type { ExamDataset, Question } from '../types/pyq';
import { computeTopicFrequency } from '../utils/analytics';
import { FrequencyBadge } from './ui/Badges';
import { StatCard } from './ui/StatCard';

interface FrequencyViewProps {
  exam: ExamDataset;
  filteredQuestions: Question[];
  selectedYears: number[];
  onInspectTopic: (topicId: string) => void;
}

function heatCellClass(count: number): string {
  if (count === 0) return 'bg-slate-50 text-slate-300';
  if (count === 1) return 'bg-indigo-100 text-indigo-800 font-semibold';
  if (count === 2) return 'bg-indigo-400 text-white font-bold';
  return 'bg-indigo-700 text-white font-bold';
}

export const FrequencyView: React.FC<FrequencyViewProps> = ({
  exam,
  filteredQuestions,
  selectedYears,
  onInspectTopic,
}) => {
  const [subjectFilter, setSubjectFilter] = useState('all');

  const rows = useMemo(() => {
    const qs =
      subjectFilter === 'all'
        ? filteredQuestions
        : filteredQuestions.filter((q) => q.subjectId === subjectFilter);
    return computeTopicFrequency(exam, qs, selectedYears).filter((r) =>
      subjectFilter === 'all' ? true : r.subjectId === subjectFilter
    );
  }, [exam, filteredQuestions, selectedYears, subjectFilter]);

  const hotCount = rows.filter((r) => r.status === 'Hot').length;
  const freqCount = rows.filter((r) => r.status === 'Frequent').length;
  const avgRecurrence =
    rows.length > 0
      ? Math.round(rows.reduce((s, r) => s + r.recurrenceRate, 0) / rows.length)
      : 0;

  const topChart = rows.slice(0, 10).map((r) => ({
    name: r.topicName.length > 26 ? `${r.topicName.slice(0, 24)}…` : r.topicName,
    count: r.count,
    color: r.subjectColor,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Frequency Analysis</h1>
          <p className="text-sm text-slate-500">
            Spot high-repetition topics appearing consistently across exam years.
          </p>
        </div>
        <select
          className="input-field w-48"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
        >
          <option value="all">All Subjects</option>
          {exam.subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Hot Topics (≥75% yrs)"
          value={hotCount}
          helper="Highest repeat probability"
          icon={Flame}
          accent="rose"
        />
        <StatCard
          label="Frequent Topics (50–74%)"
          value={freqCount}
          helper="Appear at least every alternate year"
          icon={Repeat}
          accent="indigo"
        />
        <StatCard
          label="Avg Recurrence Rate"
          value={`${avgRecurrence}%`}
          helper={`Measured across ${selectedYears.length} year(s)`}
          icon={Target}
          accent="emerald"
        />
      </div>

      {/* Bar chart */}
      <div className="card p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Top 10 Most Repeated Topics
          </h2>
          <p className="text-xs text-slate-500">Total questions asked in selected years</p>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topChart}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={175}
                tick={{ fill: '#334155', fontSize: 12 }}
              />
              <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
              <Bar dataKey="count" name="Questions" radius={[0, 6, 6, 0]}>
                {topChart.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Heatmap Matrix */}
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Topic × Year Appearance Heatmap
            </h2>
            <p className="text-xs text-slate-500">
              Click any topic row to inspect all mapped questions.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span>Less</span>
            <span className="h-4 w-4 rounded bg-slate-50 border border-slate-200" />
            <span className="h-4 w-4 rounded bg-indigo-100" />
            <span className="h-4 w-4 rounded bg-indigo-400" />
            <span className="h-4 w-4 rounded bg-indigo-700" />
            <span>More</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 sticky left-0 bg-slate-50 z-10 min-w-[220px]">
                  Topic
                </th>
                {selectedYears.map((y) => (
                  <th key={y} className="px-2 py-3 text-center font-mono">
                    {y}
                  </th>
                ))}
                <th className="px-3 py-3 text-right">Total</th>
                <th className="px-3 py-3 text-right">Recurrence</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr
                  key={row.topicId}
                  onClick={() => onInspectTopic(row.topicId)}
                  className="cursor-pointer hover:bg-slate-50/90 transition"
                >
                  <td className="px-4 py-2.5 sticky left-0 bg-white z-10">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: row.subjectColor }}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate flex items-center gap-1">
                          {row.topicName}
                          <ArrowUpRight className="h-3 w-3 text-slate-300" />
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {row.chapterName}
                        </p>
                      </div>
                    </div>
                  </td>
                  {selectedYears.map((y) => {
                    const cnt = row.byYear[y] ?? 0;
                    return (
                      <td key={y} className="px-1.5 py-2 text-center">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md font-mono text-[11px] tabular-nums ${heatCellClass(
                            cnt
                          )}`}
                        >
                          {cnt > 0 ? cnt : '·'}
                        </span>
                      </td>
                    );
                  })}
                  <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-800 tabular-nums">
                    {row.count}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-600 tabular-nums">
                    {row.recurrenceRate}%
                  </td>
                  <td className="px-4 py-2.5">
                    <FrequencyBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
