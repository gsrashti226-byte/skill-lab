import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Clock, Gauge, ShieldAlert } from 'lucide-react';
import type { DifficultyLevel, ExamDataset, Question } from '../types/pyq';
import { buildSyllabusLookup, computeYearlyTrends } from '../utils/analytics';
import { DifficultyBadge } from './ui/Badges';
import { StatCard } from './ui/StatCard';

interface DifficultyViewProps {
  exam: ExamDataset;
  filteredQuestions: Question[];
  selectedYears: number[];
}

const DIFF_COLORS: Record<DifficultyLevel, string> = {
  Easy: '#10B981',
  Medium: '#F59E0B',
  Hard: '#EF4444',
};

export const DifficultyView: React.FC<DifficultyViewProps> = ({
  exam,
  filteredQuestions,
  selectedYears,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<'all' | DifficultyLevel>('all');
  const lookup = useMemo(() => buildSyllabusLookup(exam), [exam]);

  const counts = {
    Easy: filteredQuestions.filter((q) => q.difficulty === 'Easy').length,
    Medium: filteredQuestions.filter((q) => q.difficulty === 'Medium').length,
    Hard: filteredQuestions.filter((q) => q.difficulty === 'Hard').length,
  };
  const total = Math.max(filteredQuestions.length, 1);

  const pieData = (['Easy', 'Medium', 'Hard'] as DifficultyLevel[]).map((name) => ({
    name,
    value: counts[name],
    color: DIFF_COLORS[name],
  }));

  const yearlyData = useMemo(
    () => computeYearlyTrends(exam, filteredQuestions, selectedYears),
    [exam, filteredQuestions, selectedYears]
  );

  const subjectData = useMemo(
    () =>
      exam.subjects.map((s) => {
        const subQs = filteredQuestions.filter((q) => q.subjectId === s.id);
        return {
          subject: s.shortName,
          fullName: s.name,
          Easy: subQs.filter((q) => q.difficulty === 'Easy').length,
          Medium: subQs.filter((q) => q.difficulty === 'Medium').length,
          Hard: subQs.filter((q) => q.difficulty === 'Hard').length,
        };
      }),
    [exam, filteredQuestions]
  );

  const avgTime =
    filteredQuestions.length > 0
      ? Math.round(
          filteredQuestions.reduce((s, q) => s + q.timeEstimateSeconds, 0) /
            filteredQuestions.length
        )
      : 0;

  const list =
    selectedLevel === 'all'
      ? filteredQuestions
      : filteredQuestions.filter((q) => q.difficulty === selectedLevel);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Difficulty Analysis</h1>
        <p className="text-sm text-slate-500">
          Classify questions into Easy, Medium, and Hard across subjects and years.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Easy Share"
          value={`${Math.round((counts.Easy / total) * 100)}%`}
          helper={`${counts.Easy} quick-scoring questions`}
          icon={Gauge}
          accent="emerald"
        />
        <StatCard
          label="Medium Share"
          value={`${Math.round((counts.Medium / total) * 100)}%`}
          helper={`${counts.Medium} standard application Qs`}
          icon={Activity}
          accent="amber"
        />
        <StatCard
          label="Hard Share"
          value={`${Math.round((counts.Hard / total) * 100)}%`}
          helper={`${counts.Hard} rank-deciding problems`}
          icon={ShieldAlert}
          accent="rose"
        />
        <StatCard
          label="Avg Time / Q"
          value={`${avgTime}s`}
          helper="Estimated solving time benchmark"
          icon={Clock}
          accent="indigo"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5">
          <h2 className="text-base font-bold text-slate-900">Overall Split</h2>
          <p className="text-xs text-slate-500 mb-3">Easy / Medium / Hard distribution</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 text-center">
            {pieData.map((d) => (
              <div key={d.name} className="rounded-lg bg-slate-50 p-2">
                <p className="text-[11px] font-medium text-slate-500">{d.name}</p>
                <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {d.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">
            Year-by-Year Difficulty Mix
          </h2>
          <p className="text-xs text-slate-500 mb-3">
            Stacked count of Easy, Medium, and Hard questions each year
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="year" tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="easyCount" stackId="a" name="Easy" fill="#10B981" />
                <Bar dataKey="mediumCount" stackId="a" name="Medium" fill="#F59E0B" />
                <Bar
                  dataKey="hardCount"
                  stackId="a"
                  name="Hard"
                  fill="#EF4444"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subject difficulty breakdown */}
      <div className="card p-5">
        <h2 className="text-base font-bold text-slate-900">Difficulty by Subject</h2>
        <p className="text-xs text-slate-500 mb-4">
          Compare which subject historically carries more Easy vs. Hard questions.
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subjectData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="fullName" tick={{ fill: '#334155', fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Easy" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Medium" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Hard" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Drill-down table */}
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Browse Questions by Difficulty
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'Easy', 'Medium', 'Hard'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  selectedLevel === lvl
                    ? 'bg-ink-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lvl === 'all' ? 'All' : lvl}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
          {list.slice(0, 20).map((q) => (
            <div key={q.id} className="flex items-start justify-between gap-4 px-5 py-3">
              <div className="min-w-0">
                <p className="text-sm text-slate-800 line-clamp-1">{q.prompt}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {q.year} · {lookup.subjectMap.get(q.subjectId)?.name} ·{' '}
                  {lookup.topicMap.get(q.topicId)?.name}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  ~{q.timeEstimateSeconds}s
                </span>
                <DifficultyBadge level={q.difficulty} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
