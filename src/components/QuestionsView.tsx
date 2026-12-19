import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, Upload } from 'lucide-react';
import type {
  DifficultyLevel,
  ExamDataset,
  Question,
  QuestionType,
} from '../types/pyq';
import { buildSyllabusLookup } from '../utils/analytics';
import { DifficultyBadge } from './ui/Badges';
import { EmptyState } from './ui/EmptyState';

interface QuestionsViewProps {
  exam: ExamDataset;
  filteredQuestions: Question[];
  onAddQuestion: () => void;
  onEditQuestion: (q: Question) => void;
  onDeleteQuestion: (id: string) => void;
  onOpenImport: () => void;
  presetTopicId?: string | null;
  onClearPresetTopic?: () => void;
}

export const QuestionsView: React.FC<QuestionsViewProps> = ({
  exam,
  filteredQuestions,
  onAddQuestion,
  onEditQuestion,
  onDeleteQuestion,
  onOpenImport,
  presetTopicId,
  onClearPresetTopic,
}) => {
  const [search, setSearch] = useState('');
  const [subjectId, setSubjectId] = useState('all');
  const [chapterId, setChapterId] = useState('all');
  const [difficulty, setDifficulty] = useState<'all' | DifficultyLevel>('all');
  const [qType, setQType] = useState<'all' | QuestionType>('all');

  const lookup = useMemo(() => buildSyllabusLookup(exam), [exam]);
  const selectedSubject = exam.subjects.find((s) => s.id === subjectId);
  const chapters = selectedSubject ? selectedSubject.chapters : exam.subjects.flatMap((s) => s.chapters);

  const results = useMemo(() => {
    const term = search.trim().toLowerCase();
    return filteredQuestions
      .filter((q) => {
        if (presetTopicId && q.topicId !== presetTopicId) return false;
        if (subjectId !== 'all' && q.subjectId !== subjectId) return false;
        if (chapterId !== 'all' && q.chapterId !== chapterId) return false;
        if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
        if (qType !== 'all' && q.type !== qType) return false;
        if (!term) return true;
        const topicName = lookup.topicMap.get(q.topicId)?.name ?? '';
        const chapterName = lookup.chapterMap.get(q.chapterId)?.name ?? '';
        return (
          q.prompt.toLowerCase().includes(term) ||
          q.keyConcept.toLowerCase().includes(term) ||
          topicName.toLowerCase().includes(term) ||
          chapterName.toLowerCase().includes(term) ||
          q.questionNumber.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => b.year - a.year || a.questionNumber.localeCompare(b.questionNumber));
  }, [filteredQuestions, presetTopicId, subjectId, chapterId, difficulty, qType, search, lookup]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Topic-Wise Question Classification
          </h1>
          <p className="text-sm text-slate-500">
            Showing {results.length} of {filteredQuestions.length} classified questions across subjects and chapters.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={onOpenImport} className="btn-secondary">
            <Upload className="h-4 w-4" />
            Bulk Import
          </button>
          <button onClick={onAddQuestion} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Question
          </button>
        </div>
      </div>

      {presetTopicId && (
        <div className="flex items-center justify-between rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm text-brand-800">
          <span>
            Filtered to topic:{' '}
            <strong>{lookup.topicMap.get(presetTopicId)?.name ?? presetTopicId}</strong>
          </span>
          <button
            onClick={onClearPresetTopic}
            className="text-xs font-semibold underline hover:text-brand-950"
          >
            Clear topic filter
          </button>
        </div>
      )}

      {/* Filter toolbar */}
      <div className="card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            className="input-field pl-9"
            placeholder="Search question, concept, chapter..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field"
          value={subjectId}
          onChange={(e) => {
            setSubjectId(e.target.value);
            setChapterId('all');
          }}
        >
          <option value="all">All Subjects</option>
          {exam.subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          className="input-field"
          value={chapterId}
          onChange={(e) => setChapterId(e.target.value)}
        >
          <option value="all">All Chapters</option>
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select
            className="input-field px-2"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'all' | DifficultyLevel)}
          >
            <option value="all">Diff.</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select
            className="input-field px-2"
            value={qType}
            onChange={(e) => setQType(e.target.value as 'all' | QuestionType)}
          >
            <option value="all">Type</option>
            <option value="MCQ">MCQ</option>
            <option value="MSQ">MSQ</option>
            <option value="Numerical">Num</option>
          </select>
        </div>
      </div>

      {results.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching questions found"
          description="Try broadening your search query or adjusting the active subject/chapter filters."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Year / Q#</th>
                  <th className="px-4 py-3">Question Statement</th>
                  <th className="px-4 py-3">Subject → Topic</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((q) => {
                  const sub = lookup.subjectMap.get(q.subjectId);
                  const chap = lookup.chapterMap.get(q.chapterId);
                  const topic = lookup.topicMap.get(q.topicId);
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/70 align-top">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-mono text-xs font-bold text-slate-800 block">
                          {q.year}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {q.questionNumber} · {q.type}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 max-w-md">
                        <p className="text-slate-800 text-sm line-clamp-2">{q.prompt}</p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          Concept: <span className="font-medium">{q.keyConcept}</span> · Key:{' '}
                          <span className="font-mono font-semibold text-emerald-700">
                            {q.correctAnswer}
                          </span>
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: sub?.color ?? '#64748B' }}
                          />
                          <span className="text-xs font-semibold text-slate-700">
                            {sub?.shortName ?? 'GEN'}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs text-slate-600">{chap?.name}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-brand-700 font-medium">
                          {topic?.name ?? 'Unmapped'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <DifficultyBadge level={q.difficulty} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs tabular-nums text-slate-700">
                        +{q.marks} / -{q.negativeMarks}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => onEditQuestion(q)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition"
                            title="Edit question"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDeleteQuestion(q.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                            title="Delete question"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
