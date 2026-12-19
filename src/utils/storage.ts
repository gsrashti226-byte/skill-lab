import { APP_CONFIG } from '../config/env';
import { cloneSeedExams } from '../data/seedExams';
import type { ExamDataset, Question, WorkspaceState } from '../types/pyq';

const WORKSPACE_VERSION = 1;

export function createInitialWorkspace(): WorkspaceState {
  const exams = cloneSeedExams();
  const preferred = exams.find((e) => e.id === APP_CONFIG.defaultExamId);
  return {
    version: WORKSPACE_VERSION,
    activeExamId: preferred ? preferred.id : exams[0].id,
    exams,
  };
}

export function loadWorkspace(): WorkspaceState {
  try {
    const raw = localStorage.getItem(APP_CONFIG.storageKey);
    if (!raw) return createInitialWorkspace();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    if (
      !parsed ||
      parsed.version !== WORKSPACE_VERSION ||
      !Array.isArray(parsed.exams) ||
      parsed.exams.length === 0
    ) {
      return createInitialWorkspace();
    }
    const validActive = parsed.exams.some((e) => e.id === parsed.activeExamId)
      ? (parsed.activeExamId as string)
      : parsed.exams[0].id;
    return {
      version: WORKSPACE_VERSION,
      activeExamId: validActive,
      exams: parsed.exams,
    };
  } catch {
    return createInitialWorkspace();
  }
}

export function saveWorkspace(state: WorkspaceState): boolean {
  try {
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function exportExamToJson(exam: ExamDataset): void {
  const blob = new Blob([JSON.stringify(exam, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${exam.id}-pyq-analysis.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | number | boolean): string {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportQuestionsToCsv(exam: ExamDataset, questions: Question[]): void {
  const headers = [
    'id',
    'year',
    'questionNumber',
    'subjectId',
    'chapterId',
    'topicId',
    'section',
    'type',
    'difficulty',
    'marks',
    'negativeMarks',
    'prompt',
    'correctAnswer',
    'solution',
    'keyConcept',
  ];
  const rows = questions.map((q) =>
    headers
      .map((h) => escapeCsvCell((q as unknown as Record<string, string | number | boolean>)[h]))
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${exam.id}-questions.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportedQuestionsJson(
  jsonText: string,
  exam: ExamDataset
): { questions?: Question[]; error?: string } {
  try {
    const parsed = JSON.parse(jsonText);
    const list: unknown[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as { questions?: unknown[] }).questions)
      ? (parsed as { questions: unknown[] }).questions
      : [];

    if (list.length === 0) {
      return {
        error: 'JSON must be an array of question objects or contain a non-empty "questions" array.',
      };
    }

    const fallbackPaper = exam.papers[0];
    const fallbackSubject = exam.subjects[0];
    const fallbackChapter = fallbackSubject?.chapters[0];
    const fallbackTopic = fallbackChapter?.topics[0];

    const imported: Question[] = list.map((item, idx) => {
      const obj = item as Partial<Question>;
      if (!obj.prompt || typeof obj.prompt !== 'string') {
        throw new Error(`Item #${idx + 1} is missing a valid "prompt" string.`);
      }
      if (!obj.correctAnswer || typeof obj.correctAnswer !== 'string') {
        throw new Error(`Item #${idx + 1} is missing a valid "correctAnswer" string.`);
      }
      const year = typeof obj.year === 'number' ? obj.year : fallbackPaper?.year ?? 2026;
      const matchingPaper = exam.papers.find((p) => p.year === year) ?? fallbackPaper;

      return {
        id: obj.id || `imp-${Date.now().toString(36)}-${idx}`,
        paperId: obj.paperId || matchingPaper?.id || 'custom-paper',
        year,
        questionNumber: obj.questionNumber || `IMP-${idx + 1}`,
        subjectId: obj.subjectId || fallbackSubject?.id || 'general',
        chapterId: obj.chapterId || fallbackChapter?.id || 'general',
        topicId: obj.topicId || fallbackTopic?.id || 'general',
        section: obj.section || 'Section A (MCQ)',
        type: obj.type === 'Numerical' || obj.type === 'MSQ' ? obj.type : 'MCQ',
        difficulty:
          obj.difficulty === 'Easy' || obj.difficulty === 'Hard' ? obj.difficulty : 'Medium',
        marks: typeof obj.marks === 'number' && obj.marks > 0 ? obj.marks : 4,
        negativeMarks:
          typeof obj.negativeMarks === 'number' && obj.negativeMarks >= 0
            ? obj.negativeMarks
            : 1,
        prompt: obj.prompt.trim(),
        options: Array.isArray(obj.options) ? obj.options : undefined,
        correctAnswer: obj.correctAnswer.trim(),
        solution: (obj.solution || 'Solution pending verification.').trim(),
        keyConcept: (obj.keyConcept || 'General Concept').trim(),
        timeEstimateSeconds:
          typeof obj.timeEstimateSeconds === 'number' ? obj.timeEstimateSeconds : 60,
        verifiedKey: Boolean(obj.verifiedKey ?? true),
      };
    });

    return { questions: imported };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Unable to parse JSON input.',
    };
  }
}
