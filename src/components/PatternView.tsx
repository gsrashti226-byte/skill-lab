import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Clock, Layers, Monitor, Plus } from 'lucide-react';
import type { ExamDataset, ExamPatternYear } from '../types/pyq';
import { validatePatternInput } from '../utils/validation';
import { Modal } from './ui/Modal';
import { StatCard } from './ui/StatCard';

interface PatternViewProps {
  exam: ExamDataset;
  onAddPattern: (pattern: ExamPatternYear) => void;
}

export const PatternView: React.FC<PatternViewProps> = ({ exam, onAddPattern }) => {
  const sorted = [...exam.patterns].sort((a, b) => a.year - b.year);
  const [activeYear, setActiveYear] = useState<number>(
    sorted[sorted.length - 1]?.year ?? 2026
  );
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    year: (sorted[sorted.length - 1]?.year ?? 2026) + 1,
    durationMinutes: 180,
    totalQuestions: 75,
    totalAttemptable: 75,
    totalMarks: 300,
    mode: 'CBT (Online)' as ExamPatternYear['mode'],
    changeSummary: '',
    sectionName: 'Section A (MCQ)',
    sectionType: 'MCQ' as 'MCQ' | 'MSQ' | 'Numerical',
    marksPerQ: 4,
    negMarks: 1,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const current = sorted.find((p) => p.year === activeYear) ?? sorted[sorted.length - 1];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const pattern: ExamPatternYear = {
      year: Number(form.year),
      durationMinutes: Number(form.durationMinutes),
      totalQuestions: Number(form.totalQuestions),
      totalAttemptable: Number(form.totalAttemptable),
      totalMarks: Number(form.totalMarks),
      mode: form.mode,
      changeSummary: form.changeSummary.trim() || 'Pattern update added manually.',
      sections: [
        {
          name: form.sectionName.trim() || 'Main Section',
          questionType: form.sectionType,
          totalQuestions: Number(form.totalQuestions),
          toAttempt: Number(form.totalAttemptable),
          marksPerQuestion: Number(form.marksPerQ),
          negativeMarks: Number(form.negMarks),
        },
      ],
    };
    const res = validatePatternInput(pattern);
    setErrors(res.errors);
    if (!res.valid) return;
    onAddPattern(pattern);
    setActiveYear(pattern.year);
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exam Pattern Blueprint</h1>
          <p className="text-sm text-slate-500">
            Total questions, marks, duration, sections, and year-by-year structural shifts.
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          Add Pattern Year
        </button>
      </div>

      {/* Year timeline switcher */}
      <div className="flex flex-wrap gap-2">
        {sorted.map((p) => (
          <button
            key={p.year}
            onClick={() => setActiveYear(p.year)}
            className={`rounded-lg px-3.5 py-1.5 font-mono text-sm font-semibold transition ${
              current?.year === p.year
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {p.year}
          </button>
        ))}
      </div>

      {current && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Questions"
              value={current.totalQuestions}
              helper={`${current.totalAttemptable} mandatory / attemptable`}
              icon={Layers}
              accent="indigo"
            />
            <StatCard
              label="Maximum Marks"
              value={current.totalMarks}
              helper={`Avg ${(current.totalMarks / Math.max(current.totalAttemptable, 1)).toFixed(1)} marks/Q`}
              icon={Award}
              accent="emerald"
            />
            <StatCard
              label="Exam Duration"
              value={`${current.durationMinutes} min`}
              helper={`${(current.durationMinutes / Math.max(current.totalAttemptable, 1)).toFixed(1)} min per question`}
              icon={Clock}
              accent="amber"
            />
            <StatCard
              label="Exam Mode"
              value={current.mode}
              helper={`${current.sections.length} structured section(s)`}
              icon={Monitor}
              accent="slate"
            />
          </div>

          <div className="card p-5 border-l-4 border-l-brand-600">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              {current.year} Pattern Summary
            </p>
            <p className="mt-1 text-sm text-slate-700 leading-relaxed">
              {current.changeSummary}
            </p>
          </div>

          {/* Section breakdown table */}
          <div className="card overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-bold text-slate-900">
                Section-wise Marking Scheme ({current.year})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Section</th>
                    <th className="px-5 py-3">Format</th>
                    <th className="px-5 py-3 text-right">Total Qs</th>
                    <th className="px-5 py-3 text-right">To Attempt</th>
                    <th className="px-5 py-3 text-right">Correct</th>
                    <th className="px-5 py-3 text-right">Incorrect</th>
                    <th className="px-5 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {current.sections.map((sec, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {sec.name}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="badge bg-indigo-50 text-indigo-700">
                          {sec.questionType}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums">
                        {sec.totalQuestions}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums font-semibold">
                        {sec.toAttempt}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums text-emerald-700">
                        +{sec.marksPerQuestion}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums text-rose-600">
                        {sec.negativeMarks > 0 ? `-${sec.negativeMarks}` : '0'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {sec.notes || 'Standard rule'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Historical pattern chart */}
      <div className="card p-5">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Total Questions vs. Attemptable Questions Over Time
          </h3>
          <p className="text-xs text-slate-500">
            Visualizes optional choice windows introduced or retired across exam editions.
          </p>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sorted} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
              <Bar dataKey="totalQuestions" name="Total Given" fill="#C7D2FE" radius={[6, 6, 0, 0]} />
              <Bar dataKey="totalAttemptable" name="To Attempt" fill="#4F46E5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add Exam Pattern Year"
        subtitle="Track a new or revised exam pattern edition."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Year</label>
              <input
                type="number"
                className="input-field"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              />
              {errors.year && <p className="mt-1 text-xs text-rose-600">{errors.year}</p>}
            </div>
            <div>
              <label className="label-text">Mode</label>
              <select
                className="input-field"
                value={form.mode}
                onChange={(e) =>
                  setForm({ ...form, mode: e.target.value as ExamPatternYear['mode'] })
                }
              >
                <option value="CBT (Online)">CBT (Online)</option>
                <option value="Offline (Pen & Paper)">Offline (Pen & Paper)</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="label-text">Total Questions</label>
              <input
                type="number"
                className="input-field"
                value={form.totalQuestions}
                onChange={(e) => setForm({ ...form, totalQuestions: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label-text">Attemptable Questions</label>
              <input
                type="number"
                className="input-field"
                value={form.totalAttemptable}
                onChange={(e) => setForm({ ...form, totalAttemptable: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label-text">Total Marks</label>
              <input
                type="number"
                className="input-field"
                value={form.totalMarks}
                onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label-text">Duration (min)</label>
              <input
                type="number"
                className="input-field"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
              />
            </div>
          </div>
          <div>
            <label className="label-text">Change Summary</label>
            <textarea
              className="input-field min-h-[70px]"
              placeholder="Describe what changed compared to previous year..."
              value={form.changeSummary}
              onChange={(e) => setForm({ ...form, changeSummary: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Pattern
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
