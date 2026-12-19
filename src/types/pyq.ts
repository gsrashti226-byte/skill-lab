export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export type QuestionType = 'MCQ' | 'MSQ' | 'Numerical';

export type NavigationTab =
  | 'overview'
  | 'papers'
  | 'syllabus'
  | 'pattern'
  | 'questions'
  | 'frequency'
  | 'difficulty'
  | 'weightage'
  | 'solutions'
  | 'trends';

export interface SyllabusTopic {
  id: string;
  name: string;
  code: string;
  description: string;
  priority: 'Core' | 'Important' | 'Supplementary';
}

export interface SyllabusChapter {
  id: string;
  name: string;
  officialUnit: string;
  topics: SyllabusTopic[];
}

export interface SyllabusSubject {
  id: string;
  name: string;
  shortName: string;
  color: string;
  chapters: SyllabusChapter[];
}

export interface PatternSection {
  name: string;
  questionType: QuestionType;
  totalQuestions: number;
  toAttempt: number;
  marksPerQuestion: number;
  negativeMarks: number;
  notes?: string;
}

export interface ExamPatternYear {
  year: number;
  durationMinutes: number;
  totalQuestions: number;
  totalAttemptable: number;
  totalMarks: number;
  mode: 'CBT (Online)' | 'Offline (Pen & Paper)' | 'Hybrid';
  changeSummary: string;
  sections: PatternSection[];
}

export interface QuestionPaper {
  id: string;
  year: number;
  session: string;
  date: string;
  shift?: string;
  totalQuestions: number;
  totalMarks: number;
  durationMinutes: number;
  overallDifficulty: DifficultyLevel;
  notes: string;
  verified: boolean;
}

export interface QuestionOption {
  label: string;
  text: string;
}

export interface Question {
  id: string;
  paperId: string;
  year: number;
  questionNumber: string;
  subjectId: string;
  chapterId: string;
  topicId: string;
  section: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  marks: number;
  negativeMarks: number;
  prompt: string;
  options?: QuestionOption[];
  correctAnswer: string;
  solution: string;
  keyConcept: string;
  timeEstimateSeconds: number;
  verifiedKey: boolean;
}

export interface ExamDataset {
  id: string;
  name: string;
  fullName: string;
  conductingBody: string;
  category: string;
  description: string;
  officialSyllabusYear: string;
  lastUpdated: string;
  subjects: SyllabusSubject[];
  patterns: ExamPatternYear[];
  papers: QuestionPaper[];
  questions: Question[];
}

export interface WorkspaceState {
  version: number;
  activeExamId: string;
  exams: ExamDataset[];
}

export interface YearRangeFilter {
  from: number;
  to: number;
}

export interface TopicFrequencyRow {
  topicId: string;
  topicName: string;
  chapterId: string;
  chapterName: string;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  count: number;
  totalMarks: number;
  yearsAppeared: number[];
  recurrenceRate: number;
  status: 'Hot' | 'Frequent' | 'Moderate' | 'Rare';
  byYear: Record<number, number>;
}

export interface ChapterWeightageRow {
  chapterId: string;
  chapterName: string;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  questionCount: number;
  totalMarks: number;
  markSharePct: number;
  avgMarksPerYear: number;
  difficultyScore: number;
  dominantDifficulty: DifficultyLevel;
  frequencyYears: number;
  roiCategory: 'High Yield' | 'Score Booster' | 'Selective' | 'Low Yield';
}

export interface TrendPoint {
  year: number;
  questions: number;
  totalMarks: number;
  patternQuestions: number;
  patternMarks: number;
  durationMinutes: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  easyPct: number;
  mediumPct: number;
  hardPct: number;
  difficultyIndex: number;
  subjectMarks: Record<string, number>;
  numericalPct: number;
}

export interface ChapterMomentumRow {
  chapterId: string;
  chapterName: string;
  subjectName: string;
  subjectColor: string;
  earlierAvgMarks: number;
  recentAvgMarks: number;
  deltaMarks: number;
  deltaPct: number;
  direction: 'Rising' | 'Stable' | 'Declining';
  sparkline: Array<{ year: number; marks: number }>;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
