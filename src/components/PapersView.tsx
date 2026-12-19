import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Plus,
  Trash2,
} from 'lucide-react';
import type { DifficultyLevel, ExamDataset, QuestionPaper } from '../types/pyq';
import { buildSyllabusLookup } from '../utils/analytics';
import { generateId, validatePaperInput } from '../utils/validation';
import { DifficultyBadge } from './ui/Badges';
import { EmptyState } from './ui/EmptyState';
import { Modal } from './ui/Modal';

interface PapersViewProps {
  exam: ExamDataset;
  onAddPaper: (paper: QuestionPaper) => void;
  onDeletePaper: (paperId: string) => void;
}

export const PapersView: React.FC<PapersViewProps> = ({
  exam,
  onAddPaper,
  onDeletePaper,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    exam.papers[exam.papers.length - 1]?.id ?? null
  );
  const [diffFilter, setDiffFilter] = useState<'all' | DifficultyLevel>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState<Partial<QuestionPaper>>({
    year: 2026,
    session: 'Session 2 (Apr)',
    date: '2026-04-06',
    shift: 'Shift 1',
    totalQuestions: 75,
    totalMarks: 300,
    durationMinutes: 180,
    overallDifficulty: 'Medium',
    notes: '',
    verified: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const lookup = buildSyllabusLookup(exam);
  const papers = [...exam.papers]
    .sort((a, b) => b.year - a.year || b.date.localeCompare(a.date))
    .filter((p) => (diffFilter === 'all' ? true : p.overallDifficulty === diffFilter));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validatePaperInput(form);
    setErrors(res.errors);
    if (!res.valid) return;

    onAddPaper({
      id: generateId('paper'),
      year: Number(form.year),
      session: form.session!.trim(),
      date: form.date!,
      shift: form.shift?.trim() || undefined,
      totalQuestions: Number(form.totalQuestions),
      totalMarks: Number(form.totalMarks),
      durationMinutes: Number(form.durationMinutes),
      overallDifficulty: form.overallDifficulty ?? 'Medium',
      notes: form.notes?.trim() || 'Added manually to archive.',
      verified: Boolean(form.verified),
    });
    setShowAdd(false);
    setErrors({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Previous Years’ Question Papers
          </h1>
          <p className="text-sm text-slate-500">
            Archived papers ({exam.papers.length}) spanning 5–10 years to identify longitudinal trends.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <select
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value as 'all' | DifficultyLevel)}
            className="input-field w-40"
            aria-label="Filter papers by difficulty"
          >
            <option value="all">All Difficulty</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <button onClick={() => setShowAdd(true)} className="btn-primary shrink-0">
            <Plus className="h-4 w-4" />
            Add Paper
          </button>
        </div>
      </div>

      {papers.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No question papers match"
          description="Adjust the difficulty filter or add a new paper to the archive."
        />
      ) : (
        <div className="space-y-3">
          {papers.map((paper) => {
            const paperQs = exam.questions.filter((q) => q.paperId === paper.id);
            const isOpen = expandedId === paper.id;

            return (
              <div key={paper.id} className="card overflow-hidden">
                <div
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between cursor-pointer hover:bg-slate-50/60 transition"
                  onClick={() => setExpandedId(isOpen ? null : paper.id)}
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-700 font-mono font-bold">
                      <span className="text-sm">{paper.year}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {exam.name} {paper.year} — {paper.session}
                        </h3>
                        {paper.shift && (
                          <span className="badge bg-slate-100 text-slate-600">
                            {paper.shift}
                          </span>
                        )}
                        <DifficultyBadge level={paper.overallDifficulty} />
                        {paper.verified && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verified
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {paper.date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {paper.durationMinutes} min
                        </span>
                        <span className="font-mono tabular-nums">
                          {paper.totalQuestions} Qs · {paper.totalMarks} marks
                        </span>
                        <span className="text-brand-600 font-medium">
                          {paperQs.length} indexed questions
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeletePaper(paper.id);
                      }}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                      title="Delete paper"
                      aria-label={`Delete ${paper.year} paper`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 space-y-3">
                    <p className="text-sm text-slate-600">{paper.notes}</p>
                    {paperQs.length === 0 ? (
                      <p className="text-xs italic text-slate-400">
                        No individual questions mapped to this paper yet. Add them in Topic Classification.
                      </p>
                    ) : (
                      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                            <tr>
                              <th className="px-3 py-2">Q#</th>
                              <th className="px-3 py-2">Subject & Topic</th>
                              <th className="px-3 py-2">Type</th>
                              <th className="px-3 py-2">Difficulty</th>
                              <th className="px-3 py-2">Marks</th>
                              <th className="px-3 py-2">Answer Key</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {paperQs.map((q) => (
                              <tr key={q.id} className="hover:bg-slate-50">
                                <td className="px-3 py-2 font-mono font-semibold text-slate-700">
                                  {q.questionNumber}
                                </td>
                                <td className="px-3 py-2">
                                  <div className="font-medium text-slate-800">
                                    {lookup.topicMap.get(q.topicId)?.name ?? 'Unmapped'}
                                  </div>
                                  <div className="text-slate-500">
                                    {lookup.subjectMap.get(q.subjectId)?.name}
                                  </div>
                                </td>
                                <td className="px-3 py-2 text-slate-600">{q.type}</td>
                                <td className="px-3 py-2">
                                  <DifficultyBadge level={q.difficulty} />
                                </td>
                                <td className="px-3 py-2 font-mono tabular-nums text-slate-700">
                                  +{q.marks} / -{q.negativeMarks}
                                </td>
                                <td className="px-3 py-2 font-mono font-semibold text-emerald-700">
                                  {q.correctAnswer}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add Question Paper"
        subtitle="Register a new exam year or session paper into the archive."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Exam Year</label>
              <input
                type="number"
                className="input-field"
                value={form.year ?? ''}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              />
              {errors.year && <p className="mt-1 text-xs text-rose-600">{errors.year}</p>}
            </div>
            <div>
              <label className="label-text">Session Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Session 1 (Jan)"
                value={form.session ?? ''}
                onChange={(e) => setForm({ ...form, session: e.target.value })}
              />
              {errors.session && <p className="mt-1 text-xs text-rose-600">{errors.session}</p>}
            </div>
            <div>
              <label className="label-text">Exam Date</label>
              <input
                type="date"
                className="input-field"
                value={form.date ?? ''}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
            </div>
            <div>
              <label className="label-text">Shift / Set</label>
              <input
                type="text"
                className="input-field"
                placeholder="Shift 1"
                value={form.shift ?? ''}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Total Questions</label>
              <input
                type="number"
                className="input-field"
                value={form.totalQuestions ?? ''}
                onChange={(e) => setForm({ ...form, totalQuestions: Number(e.target.value) })}
              />
              {errors.totalQuestions && (
                <p className="mt-1 text-xs text-rose-600">{errors.totalQuestions}</p>
              )}
            </div>
            <div>
              <label className="label-text">Total Marks</label>
              <input
                type="number"
                className="input-field"
                value={form.totalMarks ?? ''}
                onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })}
              />
              {errors.totalMarks && (
                <p className="mt-1 text-xs text-rose-600">{errors.totalMarks}</p>
              )}
            </div>
            <div>
              <label className="label-text">Duration (minutes)</label>
              <input
                type="number"
                className="input-field"
                value={form.durationMinutes ?? ''}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
              />
              {errors.durationMinutes && (
                <p className="mt-1 text-xs text-rose-600">{errors.durationMinutes}</p>
              )}
            </div>
            <div>
              <label className="label-text">Overall Difficulty</label>
              <select
                className="input-field"
                value={form.overallDifficulty ?? 'Medium'}
                onChange={(e) =>
                  setForm({ ...form, overallDifficulty: e.target.value as DifficultyLevel })
                }
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Notes & Highlights</label>
            <textarea
              className="input-field min-h-[72px]"
              placeholder="Key observations about this paper..."
              value={form.notes ?? ''}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(form.verified)}
              onChange={(e) => setForm({ ...form, verified: e.target.checked })}
              className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Mark paper metadata as officially verified
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Paper
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
