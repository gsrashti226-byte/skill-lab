import React, { useEffect, useState } from 'react';
import type {
  DifficultyLevel,
  ExamDataset,
  Question,
  QuestionType,
} from '../../types/pyq';
import { generateId, validateQuestionInput } from '../../utils/validation';
import { Modal } from '../ui/Modal';

interface QuestionFormModalProps {
  open: boolean;
  onClose: () => void;
  exam: ExamDataset;
  editing: Question | null;
  onSave: (q: Question) => void;
}

const DEFAULT_OPTIONS = [
  { label: 'A', text: '' },
  { label: 'B', text: '' },
  { label: 'C', text: '' },
  { label: 'D', text: '' },
];

export const QuestionFormModal: React.FC<QuestionFormModalProps> = ({
  open,
  onClose,
  exam,
  editing,
  onSave,
}) => {
  const firstPaper = exam.papers[exam.papers.length - 1];
  const firstSub = exam.subjects[0];
  const firstChap = firstSub?.chapters[0];
  const firstTopic = firstChap?.topics[0];

  const [form, setForm] = useState<Partial<Question>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        ...editing,
        options:
          editing.options && editing.options.length > 0
            ? editing.options.map((o) => ({ ...o }))
            : DEFAULT_OPTIONS.map((o) => ({ ...o })),
      });
    } else {
      setForm({
        paperId: firstPaper?.id ?? '',
        year: firstPaper?.year ?? 2026,
        questionNumber: `Q-${exam.questions.length + 1}`,
        subjectId: firstSub?.id ?? '',
        chapterId: firstChap?.id ?? '',
        topicId: firstTopic?.id ?? '',
        section: 'Section A (MCQ)',
        type: 'MCQ',
        difficulty: 'Medium',
        marks: 4,
        negativeMarks: 1,
        prompt: '',
        options: DEFAULT_OPTIONS.map((o) => ({ ...o })),
        correctAnswer: 'A',
        solution: '',
        keyConcept: '',
        timeEstimateSeconds: 60,
        verifiedKey: true,
      });
    }
    setErrors({});
  }, [open, editing, exam, firstPaper, firstSub, firstChap, firstTopic]);

  const currentSubject = exam.subjects.find((s) => s.id === form.subjectId);
  const chapters = currentSubject?.chapters ?? [];
  const currentChapter = chapters.find((c) => c.id === form.chapterId);
  const topics = currentChapter?.topics ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateQuestionInput(form);
    setErrors(res.errors);
    if (!res.valid) return;

    const selectedPaper = exam.papers.find((p) => p.id === form.paperId);
    const cleanedOptions =
      form.type === 'Numerical'
        ? undefined
        : (form.options ?? []).filter((o) => o.text.trim().length > 0);

    onSave({
      id: editing?.id ?? generateId('q'),
      paperId: form.paperId!,
      year: selectedPaper?.year ?? form.year ?? 2026,
      questionNumber: (form.questionNumber || 'Q-1').trim(),
      subjectId: form.subjectId!,
      chapterId: form.chapterId!,
      topicId: form.topicId!,
      section:
        form.section?.trim() ||
        (form.type === 'Numerical' ? 'Section B (Numerical)' : 'Section A (MCQ)'),
      type: (form.type as QuestionType) ?? 'MCQ',
      difficulty: (form.difficulty as DifficultyLevel) ?? 'Medium',
      marks: Number(form.marks),
      negativeMarks: Number(form.negativeMarks ?? 0),
      prompt: form.prompt!.trim(),
      options: cleanedOptions,
      correctAnswer: form.correctAnswer!.trim(),
      solution: form.solution!.trim(),
      keyConcept: (form.keyConcept || 'Core Concept').trim(),
      timeEstimateSeconds: Number(form.timeEstimateSeconds ?? 60),
      verifiedKey: Boolean(form.verifiedKey),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Question' : 'Add Classified Question'}
      subtitle="Map the question to an exam paper, syllabus topic, difficulty, and verified solution."
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Question Paper</label>
            <select
              className="input-field"
              value={form.paperId ?? ''}
              onChange={(e) => {
                const p = exam.papers.find((x) => x.id === e.target.value);
                setForm({ ...form, paperId: e.target.value, year: p?.year ?? form.year });
              }}
            >
              {exam.papers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.year} — {p.session}
                </option>
              ))}
            </select>
            {errors.paperId && <p className="mt-1 text-xs text-rose-600">{errors.paperId}</p>}
          </div>
          <div>
            <label className="label-text">Question Number</label>
            <input
              type="text"
              className="input-field font-mono"
              value={form.questionNumber ?? ''}
              onChange={(e) => setForm({ ...form, questionNumber: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">Format Type</label>
            <select
              className="input-field"
              value={form.type ?? 'MCQ'}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as QuestionType })
              }
            >
              <option value="MCQ">MCQ (Single Choice)</option>
              <option value="MSQ">MSQ (Multiple Select)</option>
              <option value="Numerical">Numerical / NAT</option>
            </select>
          </div>
        </div>

        {/* Cascading Subject -> Chapter -> Topic */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Subject</label>
            <select
              className="input-field"
              value={form.subjectId ?? ''}
              onChange={(e) => {
                const sub = exam.subjects.find((s) => s.id === e.target.value);
                const ch = sub?.chapters[0];
                const tp = ch?.topics[0];
                setForm({
                  ...form,
                  subjectId: e.target.value,
                  chapterId: ch?.id ?? '',
                  topicId: tp?.id ?? '',
                });
              }}
            >
              {exam.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Chapter</label>
            <select
              className="input-field"
              value={form.chapterId ?? ''}
              onChange={(e) => {
                const ch = chapters.find((c) => c.id === e.target.value);
                setForm({
                  ...form,
                  chapterId: e.target.value,
                  topicId: ch?.topics[0]?.id ?? '',
                });
              }}
            >
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Syllabus Topic</label>
            <select
              className="input-field"
              value={form.topicId ?? ''}
              onChange={(e) => setForm({ ...form, topicId: e.target.value })}
            >
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            {errors.topicId && <p className="mt-1 text-xs text-rose-600">{errors.topicId}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="label-text">Difficulty</label>
            <select
              className="input-field"
              value={form.difficulty ?? 'Medium'}
              onChange={(e) =>
                setForm({ ...form, difficulty: e.target.value as DifficultyLevel })
              }
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <div>
            <label className="label-text">Marks (+)</label>
            <input
              type="number"
              className="input-field font-mono"
              value={form.marks ?? ''}
              onChange={(e) => setForm({ ...form, marks: Number(e.target.value) })}
            />
            {errors.marks && <p className="mt-1 text-xs text-rose-600">{errors.marks}</p>}
          </div>
          <div>
            <label className="label-text">Negative (−)</label>
            <input
              type="number"
              step="0.25"
              className="input-field font-mono"
              value={form.negativeMarks ?? 0}
              onChange={(e) => setForm({ ...form, negativeMarks: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label-text">Est. Time (sec)</label>
            <input
              type="number"
              className="input-field font-mono"
              value={form.timeEstimateSeconds ?? 60}
              onChange={(e) =>
                setForm({ ...form, timeEstimateSeconds: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div>
          <label className="label-text">Question Statement</label>
          <textarea
            className="input-field min-h-[84px]"
            placeholder="Type the complete question prompt..."
            value={form.prompt ?? ''}
            onChange={(e) => setForm({ ...form, prompt: e.target.value })}
          />
          {errors.prompt && <p className="mt-1 text-xs text-rose-600">{errors.prompt}</p>}
        </div>

        {form.type !== 'Numerical' && (
          <div className="space-y-2">
            <label className="label-text">Answer Options</label>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {(form.options ?? DEFAULT_OPTIONS).map((opt, idx) => (
                <div key={opt.label} className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500 w-6">
                    {opt.label})
                  </span>
                  <input
                    type="text"
                    className="input-field"
                    placeholder={`Option ${opt.label}`}
                    value={opt.text}
                    onChange={(e) => {
                      const next = [...(form.options ?? DEFAULT_OPTIONS)];
                      next[idx] = { ...opt, text: e.target.value };
                      setForm({ ...form, options: next });
                    }}
                  />
                </div>
              ))}
            </div>
            {errors.options && <p className="mt-1 text-xs text-rose-600">{errors.options}</p>}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Correct Answer Key</label>
            <input
              type="text"
              className="input-field font-mono"
              placeholder={
                form.type === 'MSQ'
                  ? 'e.g., A, B, D'
                  : form.type === 'Numerical'
                  ? 'e.g., 42'
                  : 'e.g., B'
              }
              value={form.correctAnswer ?? ''}
              onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })}
            />
            {errors.correctAnswer && (
              <p className="mt-1 text-xs text-rose-600">{errors.correctAnswer}</p>
            )}
          </div>
          <div>
            <label className="label-text">Key Concept / Formula Tag</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Gauss’s law in conductors"
              value={form.keyConcept ?? ''}
              onChange={(e) => setForm({ ...form, keyConcept: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="label-text">Step-by-Step Solution</label>
          <textarea
            className="input-field min-h-[84px]"
            placeholder="Write the derivation or explanation..."
            value={form.solution ?? ''}
            onChange={(e) => setForm({ ...form, solution: e.target.value })}
          />
          {errors.solution && <p className="mt-1 text-xs text-rose-600">{errors.solution}</p>}
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(form.verifiedKey)}
            onChange={(e) => setForm({ ...form, verifiedKey: e.target.checked })}
            className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          Answer key verified against official release
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {editing ? 'Update Question' : 'Save Question'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
