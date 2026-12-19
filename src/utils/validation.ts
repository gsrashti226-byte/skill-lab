import type {
  ExamPatternYear,
  Question,
  QuestionPaper,
  SyllabusTopic,
  ValidationResult,
} from '../types/pyq';

export function validateQuestionInput(input: Partial<Question>): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.prompt || input.prompt.trim().length < 10) {
    errors.prompt = 'Question statement must be at least 10 characters.';
  }
  if (!input.paperId) {
    errors.paperId = 'Please select a question paper.';
  }
  if (!input.subjectId) {
    errors.subjectId = 'Please select a subject.';
  }
  if (!input.chapterId) {
    errors.chapterId = 'Please select a chapter.';
  }
  if (!input.topicId) {
    errors.topicId = 'Please map this question to a syllabus topic.';
  }
  if (!input.marks || Number.isNaN(input.marks) || input.marks <= 0) {
    errors.marks = 'Marks must be greater than 0.';
  }
  if (
    input.negativeMarks === undefined ||
    Number.isNaN(input.negativeMarks) ||
    input.negativeMarks < 0
  ) {
    errors.negativeMarks = 'Negative marks must be 0 or greater.';
  }
  if (!input.correctAnswer || !input.correctAnswer.trim()) {
    errors.correctAnswer = 'Correct answer key is required.';
  }
  if (!input.solution || input.solution.trim().length < 8) {
    errors.solution = 'Provide a short solution or explanation (min 8 chars).';
  }
  if (input.type === 'MCQ' || input.type === 'MSQ') {
    const validOpts = (input.options ?? []).filter((o) => o.text.trim().length > 0);
    if (validOpts.length < 2) {
      errors.options = 'MCQ/MSQ questions require at least 2 non-empty options.';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validatePaperInput(input: Partial<QuestionPaper>): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.year || input.year < 2000 || input.year > 2035) {
    errors.year = 'Enter a valid exam year between 2000 and 2035.';
  }
  if (!input.session || input.session.trim().length < 2) {
    errors.session = 'Session label is required (e.g., Session 1 - Jan).';
  }
  if (!input.date || !input.date.trim()) {
    errors.date = 'Paper date is required.';
  }
  if (!input.totalQuestions || input.totalQuestions <= 0) {
    errors.totalQuestions = 'Total questions must be greater than 0.';
  }
  if (!input.totalMarks || input.totalMarks <= 0) {
    errors.totalMarks = 'Total marks must be greater than 0.';
  }
  if (!input.durationMinutes || input.durationMinutes <= 0) {
    errors.durationMinutes = 'Duration must be greater than 0 minutes.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateTopicInput(input: Partial<SyllabusTopic>): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Topic name must be at least 2 characters.';
  }
  if (!input.code || input.code.trim().length < 2) {
    errors.code = 'Topic code is required (e.g., PHY-09).';
  }
  if (!input.description || input.description.trim().length < 6) {
    errors.description = 'Add a brief official syllabus description.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validatePatternInput(input: Partial<ExamPatternYear>): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.year || input.year < 2000 || input.year > 2035) {
    errors.year = 'Enter a valid year.';
  }
  if (!input.durationMinutes || input.durationMinutes <= 0) {
    errors.durationMinutes = 'Duration must be positive.';
  }
  if (!input.totalQuestions || input.totalQuestions <= 0) {
    errors.totalQuestions = 'Total questions must be positive.';
  }
  if (!input.totalMarks || input.totalMarks <= 0) {
    errors.totalMarks = 'Total marks must be positive.';
  }
  if (!input.sections || input.sections.length === 0) {
    errors.sections = 'At least one section is required.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
