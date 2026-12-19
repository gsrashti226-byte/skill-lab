import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { ExamDataset, Question } from '../types/pyq';
import { buildSyllabusLookup } from '../utils/analytics';
import { DifficultyBadge } from './ui/Badges';

interface SolutionsViewProps {
  exam: ExamDataset;
  filteredQuestions: Question[];
  onToggleVerified: (questionId: string) => void;
}

function normalizeAnswer(val: string): string {
  return val
    .toUpperCase()
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .sort()
    .join(',');
}

export const SolutionsView: React.FC<SolutionsViewProps> = ({
  exam,
  filteredQuestions,
  onToggleVerified,
}) => {
  const [practiceMode, setPracticeMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [attempts, setAttempts] = useState<Record<string, string>>({});
  const [subjectFilter, setSubjectFilter] = useState('all');

  const lookup = useMemo(() => buildSyllabusLookup(exam), [exam]);
  const list = useMemo(
    () =>
      filteredQuestions
        .filter((q) => (subjectFilter === 'all' ? true : q.subjectId === subjectFilter))
        .sort((a, b) => b.year - a.year || a.questionNumber.localeCompare(b.questionNumber)),
    [filteredQuestions, subjectFilter]
  );

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Compute self-test score
  const attemptStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let score = 0;
    let maxMarks = 0;

    list.forEach((q) => {
      const raw = attempts[q.id];
      if (!raw || !raw.trim()) return;
      attempted += 1;
      maxMarks += q.marks;
      if (normalizeAnswer(raw) === normalizeAnswer(q.correctAnswer)) {
        correct += 1;
        score += q.marks;
      } else {
        score -= q.negativeMarks;
      }
    });

    return {
      attempted,
      correct,
      wrong: attempted - correct,
      score: Number(score.toFixed(2)),
      maxMarks,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
    };
  }, [list, attempts]);

  const handleToggleMsq = (qId: string, label: string) => {
    setAttempts((prev) => {
      const current = (prev[qId] ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const set = new Set(current);
      if (set.has(label)) set.delete(label);
      else set.add(label);
      return { ...prev, [qId]: Array.from(set).sort().join(', ') };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Answer Keys & Worked Solutions
          </h1>
          <p className="text-sm text-slate-500">
            Verify official answers, review step-by-step derivations, or practice in self-test mode.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="input-field w-40"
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
          <button
            onClick={() => {
              setPracticeMode((p) => !p);
              setRevealedIds(new Set());
            }}
            className={practiceMode ? 'btn-primary' : 'btn-secondary'}
          >
            {practiceMode ? <EyeOff className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
            {practiceMode ? 'Exit Self-Test' : 'Self-Test Mode'}
          </button>
        </div>
      </div>

      {/* Live score bar when in practice mode */}
      {practiceMode && (
        <div className="card p-4 bg-gradient-to-r from-ink-900 to-brand-700 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-indigo-200">
                Attempted
              </p>
              <p className="font-mono text-xl font-bold tabular-nums">
                {attemptStats.attempted} / {list.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-indigo-200">
                Correct / Wrong
              </p>
              <p className="font-mono text-xl font-bold tabular-nums">
                <span className="text-emerald-300">{attemptStats.correct}</span> /{' '}
                <span className="text-rose-300">{attemptStats.wrong}</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-indigo-200">
                Net Score
              </p>
              <p className="font-mono text-xl font-bold tabular-nums">
                {attemptStats.score} / {attemptStats.maxMarks}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-indigo-200">
                Accuracy
              </p>
              <p className="font-mono text-xl font-bold tabular-nums">
                {attemptStats.accuracy}%
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setAttempts({});
              setRevealedIds(new Set());
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Attempts
          </button>
        </div>
      )}

      <div className="space-y-4">
        {list.map((q) => {
          const userAnswer = attempts[q.id] ?? '';
          const hasAttempt = userAnswer.trim().length > 0;
          const isCorrect =
            hasAttempt && normalizeAnswer(userAnswer) === normalizeAnswer(q.correctAnswer);
          const showKey = !practiceMode || revealedIds.has(q.id);

          return (
            <div key={q.id} className="card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold bg-ink-900 text-white px-2 py-0.5 rounded">
                    {q.year} · {q.questionNumber}
                  </span>
                  <span className="badge bg-slate-100 text-slate-700">{q.type}</span>
                  <DifficultyBadge level={q.difficulty} />
                  <span className="font-mono text-xs text-slate-500">
                    +{q.marks} / -{q.negativeMarks}
                  </span>
                  <span className="text-xs text-brand-700 font-medium">
                    {lookup.topicMap.get(q.topicId)?.name}
                  </span>
                </div>
                <button
                  onClick={() => onToggleVerified(q.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    q.verifiedKey
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                  title="Toggle official answer verification"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {q.verifiedKey ? 'Key Verified' : 'Unverified'}
                </button>
              </div>

              <p className="text-sm font-medium text-slate-900 leading-relaxed">{q.prompt}</p>

              {/* Options or Numerical input */}
              {q.options && q.options.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const selected =
                      q.type === 'MSQ'
                        ? userAnswer
                            .split(',')
                            .map((s) => s.trim())
                            .includes(opt.label)
                        : userAnswer === opt.label;
                    const isRightOpt = q.correctAnswer
                      .split(',')
                      .map((s) => s.trim())
                      .includes(opt.label);

                    let optStyle = 'border-slate-200 bg-white text-slate-700';
                    if (showKey && isRightOpt) {
                      optStyle = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-medium';
                    } else if (practiceMode && selected && !showKey) {
                      optStyle = 'border-brand-500 bg-brand-50 text-brand-900 font-medium';
                    } else if (practiceMode && selected && showKey && !isRightOpt) {
                      optStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                    }

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={!practiceMode}
                        onClick={() => {
                          if (!practiceMode) return;
                          if (q.type === 'MSQ') handleToggleMsq(q.id, opt.label);
                          else setAttempts((prev) => ({ ...prev, [q.id]: opt.label }));
                        }}
                        className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${optStyle} ${
                          practiceMode ? 'cursor-pointer hover:border-brand-400' : 'cursor-default'
                        }`}
                      >
                        <span className="font-mono text-xs font-bold shrink-0">
                          ({opt.label})
                        </span>
                        <span className="flex-1">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                practiceMode && (
                  <div className="max-w-xs">
                    <label className="label-text">Your Numerical Answer</label>
                    <input
                      type="text"
                      className="input-field font-mono"
                      placeholder="Enter numeric value..."
                      value={userAnswer}
                      onChange={(e) =>
                        setAttempts((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                    />
                  </div>
                )
              )}

              {practiceMode && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => toggleReveal(q.id)}
                    className="btn-secondary text-xs py-1.5"
                  >
                    {revealedIds.has(q.id) ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hide Answer & Solution
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Check Answer & Solution
                      </>
                    )}
                  </button>
                  {hasAttempt && revealedIds.has(q.id) && (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" /> Correct (+{q.marks})
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" /> Incorrect (-{q.negativeMarks})
                        </>
                      )}
                    </span>
                  )}
                </div>
              )}

              {showKey && (
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      Official Answer Key:{' '}
                      <span className="font-mono text-sm ml-1 bg-white px-2 py-0.5 rounded border border-emerald-200">
                        {q.correctAnswer}
                      </span>
                    </span>
                    <span className="badge bg-white text-slate-600 border border-slate-200">
                      {q.keyConcept}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{q.solution}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
