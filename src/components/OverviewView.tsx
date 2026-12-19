import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileText,
  Flame,
  Gauge,
  KeyRound,
  LayoutList,
  Lightbulb,
  Scale,
  TrendingUp,
} from 'lucide-react';
import type { ExamDataset, NavigationTab, Question } from '../types/pyq';
import {
  computeChapterWeightage,
  computeTopicFrequency,
  computeYearlyTrends,
  generateActionableInsights,
} from '../utils/analytics';
import { FrequencyBadge, RoiBadge } from './ui/Badges';
import { StatCard } from './ui/StatCard';

interface OverviewViewProps {
  exam: ExamDataset;
  filteredQuestions: Question[];
  selectedYears: number[];
  onNavigate: (tab: NavigationTab) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  exam,
  filteredQuestions,
  selectedYears,
  onNavigate,
}) => {
  const trends = useMemo(
    () => computeYearlyTrends(exam, filteredQuestions, selectedYears),
    [exam, filteredQuestions, selectedYears]
  );
  const frequency = useMemo(
    () => computeTopicFrequency(exam, filteredQuestions, selectedYears),
    [exam, filteredQuestions, selectedYears]
  );
  const weightage = useMemo(
    () => computeChapterWeightage(exam, filteredQuestions, selectedYears),
    [exam, filteredQuestions, selectedYears]
  );
  const insights = useMemo(
    () => generateActionableInsights(exam, filteredQuestions, selectedYears),
    [exam, filteredQuestions, selectedYears]
  );

  const totalTopics = exam.subjects.reduce(
    (s, sub) => s + sub.chapters.reduce((cs, ch) => cs + ch.topics.length, 0),
    0
  );
  const mappedTopics = new Set(filteredQuestions.map((q) => q.topicId)).size;
  const coveragePct = totalTopics > 0 ? Math.round((mappedTopics / totalTopics) * 100) : 0;
  const verifiedPct =
    filteredQuestions.length > 0
      ? Math.round(
          (filteredQuestions.filter((q) => q.verifiedKey).length /
            filteredQuestions.length) *
            100
        )
      : 0;
  const latestPattern = exam.patterns[exam.patterns.length - 1];

  const subjectPie = useMemo(
    () =>
      exam.subjects.map((sub) => ({
        name: sub.name,
        color: sub.color,
        marks: filteredQuestions
          .filter((q) => q.subjectId === sub.id)
          .reduce((s, q) => s + q.marks, 0),
      })),
    [exam, filteredQuestions]
  );

  const modules: Array<{
    tab: NavigationTab;
    num: string;
    title: string;
    desc: string;
    icon: typeof FileText;
  }> = [
    { tab: 'papers', num: '01', title: 'Question Papers', desc: `${exam.papers.length} papers archived`, icon: FileText },
    { tab: 'syllabus', num: '02', title: 'Official Syllabus', desc: `${coveragePct}% topic coverage`, icon: BookOpen },
    { tab: 'pattern', num: '03', title: 'Exam Pattern', desc: `${latestPattern?.totalQuestions ?? 0} Qs · ${latestPattern?.totalMarks ?? 0} marks`, icon: LayoutList },
    { tab: 'questions', num: '04', title: 'Topic Classification', desc: `${filteredQuestions.length} classified Qs`, icon: BarChart3 },
    { tab: 'frequency', num: '05', title: 'Frequency Analysis', desc: `${frequency.filter((f) => f.status === 'Hot').length} hot topics`, icon: Flame },
    { tab: 'difficulty', num: '06', title: 'Difficulty Analysis', desc: 'Easy / Medium / Hard split', icon: Gauge },
    { tab: 'weightage', num: '07', title: 'Weightage Analysis', desc: `${weightage[0]?.chapterName ?? '—'} leads`, icon: Scale },
    { tab: 'solutions', num: '08', title: 'Answer & Solutions', desc: `${verifiedPct}% keys verified`, icon: KeyRound },
    { tab: 'trends', num: '09', title: 'Trend Analysis', desc: `${selectedYears[0] ?? '—'}–${selectedYears[selectedYears.length - 1] ?? '—'} shifts`, icon: TrendingUp },
  ];

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="rounded-2xl bg-gradient-to-br from-ink-900 via-ink-800 to-brand-700 p-6 text-white shadow-elevated">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100 backdrop-blur">
              <span>{exam.conductingBody}</span>
              <span>•</span>
              <span>{exam.officialSyllabusYear}</span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {exam.name} — PYQ Intelligence Hub
            </h1>
            <p className="mt-1.5 text-sm text-slate-200/90 leading-relaxed">
              {exam.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('solutions')}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-ink-900 shadow hover:bg-indigo-50 transition"
            >
              <KeyRound className="h-4 w-4 text-brand-600" />
              Practice Answer Keys
            </button>
            <button
              onClick={() => onNavigate('trends')}
              className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/20 transition"
            >
              <TrendingUp className="h-4 w-4" />
              View Trends
            </button>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Papers Analyzed"
          value={selectedYears.length}
          helper={
            selectedYears.length
              ? `Spanning ${selectedYears[0]} – ${selectedYears[selectedYears.length - 1]}`
              : 'No years selected'
          }
          icon={FileText}
          accent="indigo"
        />
        <StatCard
          label="Classified Questions"
          value={filteredQuestions.length}
          helper={`${filteredQuestions.reduce((s, q) => s + q.marks, 0)} total marks indexed`}
          icon={BarChart3}
          accent="emerald"
        />
        <StatCard
          label="Syllabus Coverage"
          value={`${coveragePct}%`}
          helper={`${mappedTopics} of ${totalTopics} official topics tested`}
          icon={BookOpen}
          accent="amber"
        />
        <StatCard
          label="Verified Answer Keys"
          value={`${verifiedPct}%`}
          helper="Ready for self-test verification"
          icon={CheckCircle2}
          accent="rose"
        />
      </div>

      {/* Insights strip */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Lightbulb className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">Automated PYQ Insights</h2>
        </div>
        <div className="grid gap-2.5 md:grid-cols-2">
          {insights.map((tip, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-700"
            >
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Difficulty Index Trajectory
              </h3>
              <p className="text-xs text-slate-500">
                Scale: 1.0 (Easy) → 2.0 (Medium) → 3.0 (Hard)
              </p>
            </div>
            <button onClick={() => onNavigate('trends')} className="btn-ghost text-xs">
              Full trends <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="diffGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="year" tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis domain={[1, 3]} ticks={[1, 1.5, 2, 2.5, 3]} tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="difficultyIndex"
                  name="Difficulty Index"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fill="url(#diffGrad)"
                  dot={{ r: 4, fill: '#4F46E5' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">Subject Weightage Share</h3>
            <p className="text-xs text-slate-500">Marks distribution across subjects</p>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subjectPie}
                  dataKey="marks"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {subjectPie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {subjectPie.map((s) => {
              const total = Math.max(
                subjectPie.reduce((sum, x) => sum + x.marks, 0),
                1
              );
              const pct = Math.round((s.marks / total) * 100);
              return (
                <div key={s.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="font-medium text-slate-700">{s.name}</span>
                  </div>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {s.marks} marks ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top recurring + Top weightage */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-slate-900">Most Frequent Topics</h3>
            <button onClick={() => onNavigate('frequency')} className="btn-ghost text-xs">
              View matrix <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {frequency.slice(0, 5).map((row) => (
              <div key={row.topicId} className="flex items-center justify-between py-2.5 gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{row.topicName}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {row.subjectName} · {row.chapterName}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {row.count} Qs · {row.recurrenceRate}%
                  </span>
                  <FrequencyBadge status={row.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-slate-900">Highest Weightage Chapters</h3>
            <button onClick={() => onNavigate('weightage')} className="btn-ghost text-xs">
              ROI matrix <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {weightage.slice(0, 5).map((row) => (
              <div key={row.chapterId} className="flex items-center justify-between py-2.5 gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{row.chapterName}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {row.subjectName} · {row.avgMarksPerYear} marks/yr avg
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {row.markSharePct}%
                  </span>
                  <RoiBadge category={row.roiCategory} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 9-requirement navigation grid */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
          Analysis Modules (All 9 Requirements)
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.tab}
                onClick={() => onNavigate(m.tab)}
                className="card card-hover p-4 text-left flex items-start gap-3.5 group"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 group-hover:bg-brand-50 group-hover:text-brand-600 transition">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-brand-600">
                      REQ {m.num}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-brand-600 transition" />
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{m.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{m.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
