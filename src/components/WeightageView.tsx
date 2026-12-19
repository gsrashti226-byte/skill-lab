import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { Award, Scale, Sparkles } from 'lucide-react';
import type { ExamDataset, Question } from '../types/pyq';
import { computeChapterWeightage } from '../utils/analytics';
import { DifficultyBadge, RoiBadge } from './ui/Badges';
import { StatCard } from './ui/StatCard';

interface WeightageViewProps {
  exam: ExamDataset;
  filteredQuestions: Question[];
  selectedYears: number[];
}

export const WeightageView: React.FC<WeightageViewProps> = ({
  exam,
  filteredQuestions,
  selectedYears,
}) => {
  const [sortBy, setSortBy] = useState<'marks' | 'difficulty' | 'years'>('marks');

  const rows = useMemo(() => {
    const computed = computeChapterWeightage(exam, filteredQuestions, selectedYears);
    if (sortBy === 'difficulty') {
      return [...computed].sort((a, b) => a.difficultyScore - b.difficultyScore);
    }
    if (sortBy === 'years') {
      return [...computed].sort((a, b) => b.frequencyYears - a.frequencyYears);
    }
    return computed;
  }, [exam, filteredQuestions, selectedYears, sortBy]);

  const totalMarks = filteredQuestions.reduce((s, q) => s + q.marks, 0);
  const topChapter = rows.reduce(
    (best, r) => (r.totalMarks > (best?.totalMarks ?? -1) ? r : best),
    rows[0]
  );
  const boosters = rows.filter((r) => r.roiCategory === 'Score Booster');

  const avgShare =
    rows.length > 0
      ? Number((rows.reduce((s, r) => s + r.markSharePct, 0) / rows.length).toFixed(1))
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Weightage & ROI Analysis</h1>
        <p className="text-sm text-slate-500">
          Identify chapters carrying the highest marks and plot return-on-effort quadrants.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Marks Indexed"
          value={totalMarks}
          helper={`Across ${filteredQuestions.length} mapped questions`}
          icon={Scale}
          accent="indigo"
        />
        <StatCard
          label="Highest Weightage"
          value={topChapter?.chapterName ?? '—'}
          helper={
            topChapter
              ? `${topChapter.markSharePct}% share (${topChapter.totalMarks} marks)`
              : ''
          }
          icon={Award}
          accent="emerald"
        />
        <StatCard
          label="Score Booster Chapters"
          value={boosters.length}
          helper="High marks at lower average difficulty"
          icon={Sparkles}
          accent="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-base font-bold text-slate-900">
            Chapter Weightage (% Marks)
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Share of total exam marks across all selected years
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={rows}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="chapterName"
                  width={150}
                  tick={{ fill: '#334155', fontSize: 12 }}
                />
                <Tooltip
                  formatter={(v: number) => [`${v}%`, 'Marks Share']}
                  contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="markSharePct" radius={[0, 6, 6, 0]}>
                  {rows.map((r) => (
                    <Cell key={r.chapterId} fill={r.subjectColor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-bold text-slate-900">
            ROI Quadrant: Difficulty vs. Marks Share
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Upper-left = <strong>Score Boosters</strong> (high marks, easier difficulty)
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  dataKey="difficultyScore"
                  name="Difficulty"
                  domain={[1, 3]}
                  ticks={[1, 1.5, 2, 2.5, 3]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  type="number"
                  dataKey="markSharePct"
                  name="Marks %"
                  unit="%"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <ZAxis type="number" dataKey="questionCount" range={[70, 360]} />
                <ReferenceLine x={2} stroke="#94A3B8" strokeDasharray="4 4" />
                <ReferenceLine y={avgShare} stroke="#94A3B8" strokeDasharray="4 4" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    if (!payload || !payload.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                        <p className="font-bold text-slate-900">{d.chapterName}</p>
                        <p className="text-slate-500">{d.subjectName}</p>
                        <p className="mt-1 font-mono text-slate-700">
                          Weightage: {d.markSharePct}% ({d.totalMarks}m)
                        </p>
                        <p className="font-mono text-slate-700">
                          Difficulty: {d.difficultyScore} / 3.0
                        </p>
                        <p className="mt-1 font-semibold text-brand-600">{d.roiCategory}</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={rows}>
                  {rows.map((r) => (
                    <Cell key={r.chapterId} fill={r.subjectColor} fillOpacity={0.85} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Chapter Weightage Table</h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Sort by:</span>
            <select
              className="input-field py-1.5 w-36 text-xs"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'marks' | 'difficulty' | 'years')}
            >
              <option value="marks">Highest Marks</option>
              <option value="difficulty">Easiest First</option>
              <option value="years">Most Years</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Chapter</th>
                <th className="px-4 py-3 text-right">Questions</th>
                <th className="px-4 py-3 text-right">Total Marks</th>
                <th className="px-4 py-3 text-right">Share %</th>
                <th className="px-4 py-3 text-right">Avg / Year</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-5 py-3">ROI Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.chapterId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: r.subjectColor }}
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{r.chapterName}</p>
                        <p className="text-xs text-slate-500">{r.subjectName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {r.questionCount}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                    {r.totalMarks}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {r.markSharePct}%
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {r.avgMarksPerYear}
                  </td>
                  <td className="px-4 py-3">
                    <DifficultyBadge level={r.dominantDifficulty} />
                  </td>
                  <td className="px-5 py-3">
                    <RoiBadge category={r.roiCategory} />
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
