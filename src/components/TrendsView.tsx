import React, { useMemo } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, Minus, TrendingUp } from 'lucide-react';
import type { ExamDataset, Question } from '../types/pyq';
import {
  computeChapterMomentum,
  computeYearlyTrends,
} from '../utils/analytics';

interface TrendsViewProps {
  exam: ExamDataset;
  filteredQuestions: Question[];
  selectedYears: number[];
}

export const TrendsView: React.FC<TrendsViewProps> = ({
  exam,
  filteredQuestions,
  selectedYears,
}) => {
  const trends = useMemo(
    () => computeYearlyTrends(exam, filteredQuestions, selectedYears),
    [exam, filteredQuestions, selectedYears]
  );

  const momentum = useMemo(
    () => computeChapterMomentum(exam, filteredQuestions, selectedYears),
    [exam, filteredQuestions, selectedYears]
  );

  const subjectTrendData = useMemo(
    () =>
      trends.map((t) => ({
        year: t.year,
        ...t.subjectMarks,
      })),
    [trends]
  );

  const patternShifts = exam.patterns.filter(
    (p) =>
      selectedYears.length === 0 ||
      (p.year >= selectedYears[0] && p.year <= selectedYears[selectedYears.length - 1])
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Multi-Year Trend Analysis</h1>
        <p className="text-sm text-slate-500">
          Track changes in exam pattern, difficulty trajectory, question format share, and rising chapters.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Difficulty + Numerical Shift */}
        <div className="card p-5">
          <h2 className="text-base font-bold text-slate-900">
            Difficulty Index & Numerical Share Trend
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            How question complexity and non-MCQ formats evolved across editions
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="year" tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis
                  yAxisId="left"
                  domain={[1, 3]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  unit="%"
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="difficultyIndex"
                  name="Difficulty (1–3)"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="numericalPct"
                  name="Numerical Share %"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject marks over time */}
        <div className="card p-5">
          <h2 className="text-base font-bold text-slate-900">
            Subject Marks Trend Over Years
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Indexed marks per subject across selected papers
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={subjectTrendData}
                margin={{ top: 8, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="year" tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {exam.subjects.map((sub) => (
                  <Line
                    key={sub.id}
                    type="monotone"
                    dataKey={sub.id}
                    name={sub.name}
                    stroke={sub.color}
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Chapter Momentum */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-brand-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Chapter Momentum (Earlier vs. Recent Papers)
            </h2>
            <p className="text-xs text-slate-500">
              Compares average marks/year in the first half vs. second half of the selected window.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Chapter</th>
                <th className="px-4 py-3 text-right">Earlier Avg</th>
                <th className="px-4 py-3 text-right">Recent Avg</th>
                <th className="px-4 py-3 text-right">Delta</th>
                <th className="px-4 py-3">Trend</th>
                <th className="px-5 py-3">Sparkline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {momentum.map((m) => {
                const maxVal = Math.max(...m.sparkline.map((p) => p.marks), 1);
                return (
                  <tr key={m.chapterId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: m.subjectColor }}
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{m.chapterName}</p>
                          <p className="text-xs text-slate-500">{m.subjectName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                      {m.earlierAvgMarks}m
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {m.recentAvgMarks}m
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                        m.deltaMarks > 0
                          ? 'text-emerald-600'
                          : m.deltaMarks < 0
                          ? 'text-rose-600'
                          : 'text-slate-500'
                      }`}
                    >
                      {m.deltaMarks > 0 ? `+${m.deltaMarks}` : m.deltaMarks}m
                    </td>
                    <td className="px-4 py-3">
                      {m.direction === 'Rising' ? (
                        <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">
                          <ArrowUpRight className="h-3 w-3" /> Rising
                        </span>
                      ) : m.direction === 'Declining' ? (
                        <span className="badge bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200">
                          <ArrowDownRight className="h-3 w-3" /> Declining
                        </span>
                      ) : (
                        <span className="badge bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200">
                          <Minus className="h-3 w-3" /> Stable
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-end gap-1 h-7">
                        {m.sparkline.map((pt) => (
                          <div
                            key={pt.year}
                            title={`${pt.year}: ${pt.marks} marks`}
                            className="w-3 rounded-t transition-all"
                            style={{
                              height: `${Math.max(12, Math.round((pt.marks / maxVal) * 100))}%`,
                              backgroundColor: m.subjectColor,
                              opacity: pt.marks > 0 ? 0.85 : 0.15,
                            }}
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pattern Evolution Timeline */}
      <div className="card p-5">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Exam Pattern Evolution Timeline
        </h2>
        <ol className="relative border-l-2 border-slate-200 ml-3 space-y-5">
          {[...patternShifts].sort((a, b) => b.year - a.year).map((p) => (
            <li key={p.year} className="ml-6">
              <span className="absolute -left-[9px] flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 ring-4 ring-white" />
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {p.year}
                </span>
                <span className="badge bg-slate-100 text-slate-700 font-mono">
                  {p.totalQuestions} Qs · {p.totalMarks} marks · {p.durationMinutes} min
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {p.changeSummary}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};
