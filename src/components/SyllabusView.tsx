import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Plus,
  Trash2,
} from 'lucide-react';
import type { ExamDataset, Question, SyllabusTopic } from '../types/pyq';
import { generateId, validateTopicInput } from '../utils/validation';
import { Modal } from './ui/Modal';

interface SyllabusViewProps {
  exam: ExamDataset;
  filteredQuestions: Question[];
  onAddTopic: (subjectId: string, chapterId: string, topic: SyllabusTopic) => void;
  onDeleteTopic: (subjectId: string, chapterId: string, topicId: string) => void;
}

export const SyllabusView: React.FC<SyllabusViewProps> = ({
  exam,
  filteredQuestions,
  onAddTopic,
  onDeleteTopic,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [modalTarget, setModalTarget] = useState<{
    subjectId: string;
    chapterId: string;
    chapterName: string;
  } | null>(null);
  const [topicForm, setTopicForm] = useState<Partial<SyllabusTopic>>({
    name: '',
    code: '',
    description: '',
    priority: 'Core',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const topicCounts = new Map<string, number>();
  const topicMarks = new Map<string, number>();
  const knownTopicIds = new Set<string>();

  exam.subjects.forEach((s) =>
    s.chapters.forEach((c) => c.topics.forEach((t) => knownTopicIds.add(t.id)))
  );

  let unmappedCount = 0;
  filteredQuestions.forEach((q) => {
    if (!knownTopicIds.has(q.topicId)) {
      unmappedCount += 1;
    } else {
      topicCounts.set(q.topicId, (topicCounts.get(q.topicId) ?? 0) + 1);
      topicMarks.set(q.topicId, (topicMarks.get(q.topicId) ?? 0) + q.marks);
    }
  });

  const totalTopics = knownTopicIds.size;
  const testedTopics = Array.from(knownTopicIds).filter(
    (id) => (topicCounts.get(id) ?? 0) > 0
  ).length;
  const coveragePct = totalTopics > 0 ? Math.round((testedTopics / totalTopics) * 100) : 0;

  const displayedSubjects =
    selectedSubjectId === 'all'
      ? exam.subjects
      : exam.subjects.filter((s) => s.id === selectedSubjectId);

  const handleSaveTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTarget) return;
    const res = validateTopicInput(topicForm);
    setErrors(res.errors);
    if (!res.valid) return;

    onAddTopic(modalTarget.subjectId, modalTarget.chapterId, {
      id: generateId('topic'),
      name: topicForm.name!.trim(),
      code: topicForm.code!.trim().toUpperCase(),
      description: topicForm.description!.trim(),
      priority: topicForm.priority ?? 'Core',
    });
    setModalTarget(null);
    setTopicForm({ name: '', code: '', description: '', priority: 'Core' });
    setErrors({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Official Syllabus Mapper
          </h1>
          <p className="text-sm text-slate-500">
            {exam.officialSyllabusYear} — map every question to an official subject, chapter, and topic.
          </p>
        </div>
        <select
          value={selectedSubjectId}
          onChange={(e) => setSelectedSubjectId(e.target.value)}
          className="input-field w-48"
        >
          <option value="all">All Subjects</option>
          {exam.subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Coverage Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5 md:col-span-2">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-700 mb-2">
            <span>Overall Syllabus Coverage</span>
            <span className="font-mono text-brand-600 tabular-nums">
              {testedTopics} / {totalTopics} topics ({coveragePct}%)
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-300"
              style={{ width: `${coveragePct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Topics with at least one PYQ in the currently selected year range are counted as covered.
          </p>
        </div>

        <div className="card p-5 flex items-center gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              unmappedCount > 0
                ? 'bg-amber-50 text-amber-600'
                : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {unmappedCount > 0 ? (
              <AlertCircle className="h-5 w-5" />
            ) : (
              <CheckCircle2 className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900 tabular-nums">
              {unmappedCount} Unmapped
            </p>
            <p className="text-xs text-slate-500">
              {unmappedCount === 0
                ? '100% of filtered questions cleanly mapped'
                : 'Questions missing a valid syllabus topic'}
            </p>
          </div>
        </div>
      </div>

      {/* Subject -> Chapter -> Topic Tree */}
      <div className="space-y-6">
        {displayedSubjects.map((subject) => (
          <div key={subject.id} className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: subject.color }}
              />
              <h2 className="text-lg font-bold text-slate-900">{subject.name}</h2>
              <span className="badge bg-slate-100 text-slate-600">
                {subject.chapters.length} chapters
              </span>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {subject.chapters.map((chapter) => (
                <div key={chapter.id} className="card overflow-hidden flex flex-col">
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-slate-500" />
                        <h3 className="text-sm font-bold text-slate-900">
                          {chapter.name}
                        </h3>
                      </div>
                      <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                        {chapter.officialUnit}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setModalTarget({
                          subjectId: subject.id,
                          chapterId: chapter.id,
                          chapterName: chapter.name,
                        })
                      }
                      className="btn-secondary py-1 px-2.5 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Topic
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 flex-1">
                    {chapter.topics.map((topic) => {
                      const qCount = topicCounts.get(topic.id) ?? 0;
                      const marks = topicMarks.get(topic.id) ?? 0;
                      return (
                        <div
                          key={topic.id}
                          className="px-5 py-3.5 hover:bg-slate-50/50 transition flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-semibold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                                {topic.code}
                              </span>
                              <span className="text-sm font-semibold text-slate-900">
                                {topic.name}
                              </span>
                              <span
                                className={`badge text-[10px] py-0 ${
                                  topic.priority === 'Core'
                                    ? 'bg-indigo-50 text-indigo-700'
                                    : topic.priority === 'Important'
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {topic.priority}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                              {topic.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="text-right">
                              <p className="font-mono text-xs font-semibold text-slate-800 tabular-nums">
                                {qCount} Qs
                              </p>
                              <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                                {marks}m
                              </p>
                            </div>
                            <button
                              onClick={() =>
                                onDeleteTopic(subject.id, chapter.id, topic.id)
                              }
                              className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-50 hover:text-rose-600 transition"
                              title="Remove topic"
                              aria-label={`Remove ${topic.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(modalTarget)}
        onClose={() => setModalTarget(null)}
        title="Add Syllabus Topic"
        subtitle={
          modalTarget ? `Adding topic under chapter: ${modalTarget.chapterName}` : ''
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveTopic} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Topic Code</label>
              <input
                type="text"
                className="input-field font-mono"
                placeholder="e.g., PHY-10"
                value={topicForm.code ?? ''}
                onChange={(e) => setTopicForm({ ...topicForm, code: e.target.value })}
              />
              {errors.code && <p className="mt-1 text-xs text-rose-600">{errors.code}</p>}
            </div>
            <div>
              <label className="label-text">Priority</label>
              <select
                className="input-field"
                value={topicForm.priority ?? 'Core'}
                onChange={(e) =>
                  setTopicForm({
                    ...topicForm,
                    priority: e.target.value as SyllabusTopic['priority'],
                  })
                }
              >
                <option value="Core">Core</option>
                <option value="Important">Important</option>
                <option value="Supplementary">Supplementary</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Topic Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Gravitation & Satellites"
              value={topicForm.name ?? ''}
              onChange={(e) => setTopicForm({ ...topicForm, name: e.target.value })}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
          </div>
          <div>
            <label className="label-text">Official Syllabus Description</label>
            <textarea
              className="input-field min-h-[72px]"
              placeholder="List subtopics from the official syllabus..."
              value={topicForm.description ?? ''}
              onChange={(e) =>
                setTopicForm({ ...topicForm, description: e.target.value })
              }
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalTarget(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Topic
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
