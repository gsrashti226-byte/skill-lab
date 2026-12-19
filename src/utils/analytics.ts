import type {
  ChapterMomentumRow,
  ChapterWeightageRow,
  DifficultyLevel,
  ExamDataset,
  Question,
  TopicFrequencyRow,
  TrendPoint,
  YearRangeFilter,
} from '../types/pyq';

export interface SyllabusLookup {
  subjectMap: Map<string, { id: string; name: string; shortName: string; color: string }>;
  chapterMap: Map<string, { id: string; name: string; subjectId: string; officialUnit: string }>;
  topicMap: Map<
    string,
    {
      id: string;
      name: string;
      code: string;
      description: string;
      priority: 'Core' | 'Important' | 'Supplementary';
      chapterId: string;
      subjectId: string;
    }
  >;
}

export function buildSyllabusLookup(exam: ExamDataset): SyllabusLookup {
  const subjectMap = new Map<string, { id: string; name: string; shortName: string; color: string }>();
  const chapterMap = new Map<string, { id: string; name: string; subjectId: string; officialUnit: string }>();
  const topicMap = new Map<
    string,
    {
      id: string;
      name: string;
      code: string;
      description: string;
      priority: 'Core' | 'Important' | 'Supplementary';
      chapterId: string;
      subjectId: string;
    }
  >();

  for (const subject of exam.subjects) {
    subjectMap.set(subject.id, {
      id: subject.id,
      name: subject.name,
      shortName: subject.shortName,
      color: subject.color,
    });
    for (const chapter of subject.chapters) {
      chapterMap.set(chapter.id, {
        id: chapter.id,
        name: chapter.name,
        subjectId: subject.id,
        officialUnit: chapter.officialUnit,
      });
      for (const topic of chapter.topics) {
        topicMap.set(topic.id, {
          id: topic.id,
          name: topic.name,
          code: topic.code,
          description: topic.description,
          priority: topic.priority,
          chapterId: chapter.id,
          subjectId: subject.id,
        });
      }
    }
  }

  return { subjectMap, chapterMap, topicMap };
}

export function getAvailableYears(exam: ExamDataset): number[] {
  const set = new Set<number>();
  exam.papers.forEach((p) => set.add(p.year));
  exam.patterns.forEach((p) => set.add(p.year));
  exam.questions.forEach((q) => set.add(q.year));
  return Array.from(set).sort((a, b) => a - b);
}

export function filterQuestionsByRange(
  questions: Question[],
  range: YearRangeFilter,
  subjectId?: string
): Question[] {
  return questions.filter((q) => {
    if (q.year < range.from || q.year > range.to) return false;
    if (subjectId && subjectId !== 'all' && q.subjectId !== subjectId) return false;
    return true;
  });
}

export function difficultyNumeric(level: DifficultyLevel): number {
  if (level === 'Easy') return 1;
  if (level === 'Medium') return 2;
  return 3;
}

export function difficultyLabelFromScore(score: number): DifficultyLevel {
  if (score < 1.65) return 'Easy';
  if (score < 2.35) return 'Medium';
  return 'Hard';
}

export function computeTopicFrequency(
  exam: ExamDataset,
  questions: Question[],
  years: number[]
): TopicFrequencyRow[] {
  const lookup = buildSyllabusLookup(exam);
  const totalYears = Math.max(years.length, 1);

  const grouped = new Map<
    string,
    { count: number; totalMarks: number; byYear: Record<number, number> }
  >();

  for (const [topicId] of lookup.topicMap) {
    const init: Record<number, number> = {};
    years.forEach((y) => {
      init[y] = 0;
    });
    grouped.set(topicId, { count: 0, totalMarks: 0, byYear: init });
  }

  for (const q of questions) {
    let bucket = grouped.get(q.topicId);
    if (!bucket) {
      const init: Record<number, number> = {};
      years.forEach((y) => {
        init[y] = 0;
      });
      bucket = { count: 0, totalMarks: 0, byYear: init };
      grouped.set(q.topicId, bucket);
    }
    bucket.count += 1;
    bucket.totalMarks += q.marks;
    bucket.byYear[q.year] = (bucket.byYear[q.year] ?? 0) + 1;
  }

  const rows: TopicFrequencyRow[] = [];
  for (const [topicId, bucket] of grouped) {
    const topic = lookup.topicMap.get(topicId);
    if (!topic) continue;
    const chapter = lookup.chapterMap.get(topic.chapterId);
    const subject = lookup.subjectMap.get(topic.subjectId);
    const yearsAppeared = years.filter((y) => (bucket.byYear[y] ?? 0) > 0);
    const recurrenceRate = Math.round((yearsAppeared.length / totalYears) * 100);

    let status: TopicFrequencyRow['status'] = 'Rare';
    if (recurrenceRate >= 75) status = 'Hot';
    else if (recurrenceRate >= 50) status = 'Frequent';
    else if (recurrenceRate >= 25) status = 'Moderate';

    rows.push({
      topicId,
      topicName: topic.name,
      chapterId: topic.chapterId,
      chapterName: chapter?.name ?? 'Unassigned',
      subjectId: topic.subjectId,
      subjectName: subject?.name ?? 'General',
      subjectColor: subject?.color ?? '#64748B',
      count: bucket.count,
      totalMarks: bucket.totalMarks,
      yearsAppeared,
      recurrenceRate,
      status,
      byYear: bucket.byYear,
    });
  }

  return rows.sort((a, b) => b.count - a.count || b.recurrenceRate - a.recurrenceRate);
}

export function computeChapterWeightage(
  exam: ExamDataset,
  questions: Question[],
  years: number[]
): ChapterWeightageRow[] {
  const lookup = buildSyllabusLookup(exam);
  const totalMarksAll = Math.max(
    questions.reduce((sum, q) => sum + q.marks, 0),
    1
  );
  const yearCount = Math.max(years.length, 1);

  const buckets = new Map<
    string,
    { count: number; marks: number; diffSum: number; yearSet: Set<number> }
  >();

  for (const [chapterId] of lookup.chapterMap) {
    buckets.set(chapterId, { count: 0, marks: 0, diffSum: 0, yearSet: new Set() });
  }

  for (const q of questions) {
    const b = buckets.get(q.chapterId);
    if (!b) continue;
    b.count += 1;
    b.marks += q.marks;
    b.diffSum += difficultyNumeric(q.difficulty);
    b.yearSet.add(q.year);
  }

  const rows: ChapterWeightageRow[] = [];
  for (const [chapterId, b] of buckets) {
    const chapter = lookup.chapterMap.get(chapterId);
    if (!chapter) continue;
    const subject = lookup.subjectMap.get(chapter.subjectId);
    const difficultyScore = b.count > 0 ? Number((b.diffSum / b.count).toFixed(2)) : 0;
    const markSharePct = Number(((b.marks / totalMarksAll) * 100).toFixed(1));
    rows.push({
      chapterId,
      chapterName: chapter.name,
      subjectId: chapter.subjectId,
      subjectName: subject?.name ?? 'General',
      subjectColor: subject?.color ?? '#64748B',
      questionCount: b.count,
      totalMarks: b.marks,
      markSharePct,
      avgMarksPerYear: Number((b.marks / yearCount).toFixed(1)),
      difficultyScore,
      dominantDifficulty: b.count > 0 ? difficultyLabelFromScore(difficultyScore) : 'Medium',
      frequencyYears: b.yearSet.size,
      roiCategory: 'Selective',
    });
  }

  const avgMarks =
    rows.reduce((sum, r) => sum + r.totalMarks, 0) / Math.max(rows.length, 1);
  const avgDiff =
    rows.filter((r) => r.questionCount > 0).reduce((s, r) => s + r.difficultyScore, 0) /
    Math.max(rows.filter((r) => r.questionCount > 0).length, 1);

  for (const r of rows) {
    if (r.totalMarks >= avgMarks && r.difficultyScore <= avgDiff) {
      r.roiCategory = 'Score Booster';
    } else if (r.totalMarks >= avgMarks) {
      r.roiCategory = 'High Yield';
    } else if (r.difficultyScore <= avgDiff && r.totalMarks > 0) {
      r.roiCategory = 'Selective';
    } else {
      r.roiCategory = 'Low Yield';
    }
  }

  return rows.sort((a, b) => b.totalMarks - a.totalMarks);
}

export function computeYearlyTrends(
  exam: ExamDataset,
  questions: Question[],
  years: number[]
): TrendPoint[] {
  return years.map((year) => {
    const yearQs = questions.filter((q) => q.year === year);
    const totalMarks = yearQs.reduce((s, q) => s + q.marks, 0);
    const easyCount = yearQs.filter((q) => q.difficulty === 'Easy').length;
    const mediumCount = yearQs.filter((q) => q.difficulty === 'Medium').length;
    const hardCount = yearQs.filter((q) => q.difficulty === 'Hard').length;
    const denom = Math.max(yearQs.length, 1);
    const numericalCount = yearQs.filter((q) => q.type === 'Numerical').length;
    const diffIndex =
      yearQs.length > 0
        ? Number(
            (
              yearQs.reduce((s, q) => s + difficultyNumeric(q.difficulty), 0) /
              yearQs.length
            ).toFixed(2)
          )
        : 0;

    const pattern =
      exam.patterns.find((p) => p.year === year) ??
      [...exam.patterns].reverse().find((p) => p.year <= year);

    const subjectMarks: Record<string, number> = {};
    exam.subjects.forEach((subj) => {
      subjectMarks[subj.id] = yearQs
        .filter((q) => q.subjectId === subj.id)
        .reduce((s, q) => s + q.marks, 0);
    });

    return {
      year,
      questions: yearQs.length,
      totalMarks,
      patternQuestions: pattern?.totalQuestions ?? 0,
      patternMarks: pattern?.totalMarks ?? 0,
      durationMinutes: pattern?.durationMinutes ?? 180,
      easyCount,
      mediumCount,
      hardCount,
      easyPct: Math.round((easyCount / denom) * 100),
      mediumPct: Math.round((mediumCount / denom) * 100),
      hardPct: Math.round((hardCount / denom) * 100),
      difficultyIndex: diffIndex,
      subjectMarks,
      numericalPct: Math.round((numericalCount / denom) * 100),
    };
  });
}

export function computeChapterMomentum(
  exam: ExamDataset,
  questions: Question[],
  years: number[]
): ChapterMomentumRow[] {
  const lookup = buildSyllabusLookup(exam);
  if (years.length === 0) return [];
  const midpoint = Math.ceil(years.length / 2);
  const earlierYears = years.slice(0, midpoint);
  const recentYears = years.slice(midpoint);
  const earlierDenom = Math.max(earlierYears.length, 1);
  const recentDenom = Math.max(recentYears.length, 1);

  const rows: ChapterMomentumRow[] = [];

  for (const [chapterId, chapter] of lookup.chapterMap) {
    const subject = lookup.subjectMap.get(chapter.subjectId);
    const chapterQs = questions.filter((q) => q.chapterId === chapterId);
    const earlierMarks = chapterQs
      .filter((q) => earlierYears.includes(q.year))
      .reduce((s, q) => s + q.marks, 0);
    const recentMarks = chapterQs
      .filter((q) => recentYears.includes(q.year))
      .reduce((s, q) => s + q.marks, 0);

    const earlierAvgMarks = Number((earlierMarks / earlierDenom).toFixed(1));
    const recentAvgMarks = Number((recentMarks / recentDenom).toFixed(1));
    const deltaMarks = Number((recentAvgMarks - earlierAvgMarks).toFixed(1));
    const deltaPct =
      earlierAvgMarks > 0
        ? Math.round((deltaMarks / earlierAvgMarks) * 100)
        : recentAvgMarks > 0
        ? 100
        : 0;

    let direction: ChapterMomentumRow['direction'] = 'Stable';
    if (deltaMarks >= 1) direction = 'Rising';
    else if (deltaMarks <= -1) direction = 'Declining';

    const sparkline = years.map((y) => ({
      year: y,
      marks: chapterQs.filter((q) => q.year === y).reduce((s, q) => s + q.marks, 0),
    }));

    rows.push({
      chapterId,
      chapterName: chapter.name,
      subjectName: subject?.name ?? 'General',
      subjectColor: subject?.color ?? '#64748B',
      earlierAvgMarks,
      recentAvgMarks,
      deltaMarks,
      deltaPct,
      direction,
      sparkline,
    });
  }

  return rows.sort((a, b) => b.deltaMarks - a.deltaMarks);
}

export function generateActionableInsights(
  exam: ExamDataset,
  questions: Question[],
  years: number[]
): string[] {
  const insights: string[] = [];
  if (questions.length === 0 || years.length === 0) {
    return ['Add or import question records to unlock automated multi-year insights.'];
  }

  const freq = computeTopicFrequency(exam, questions, years);
  const hotTopics = freq.filter((t) => t.status === 'Hot');
  if (hotTopics.length > 0) {
    const names = hotTopics.slice(0, 3).map((t) => t.topicName).join(', ');
    insights.push(
      `${hotTopics.length} recurring "Hot" topic(s) appeared in ≥75% of selected years — prioritize ${names}.`
    );
  }

  const weightage = computeChapterWeightage(exam, questions, years);
  const boosters = weightage.filter((w) => w.roiCategory === 'Score Booster');
  if (boosters.length > 0) {
    insights.push(
      `${boosters[0].chapterName} (${boosters[0].subjectName}) is the top Score Booster with ${boosters[0].markSharePct}% marks at ${boosters[0].dominantDifficulty} difficulty.`
    );
  }

  const trends = computeYearlyTrends(exam, questions, years);
  if (trends.length >= 2) {
    const first = trends[0];
    const last = trends[trends.length - 1];
    const diffDelta = Number((last.difficultyIndex - first.difficultyIndex).toFixed(2));
    if (diffDelta > 0.2) {
      insights.push(
        `Difficulty index rose from ${first.difficultyIndex} (${first.year}) to ${last.difficultyIndex} (${last.year}) — expect deeper conceptual problems.`
      );
    } else if (diffDelta < -0.2) {
      insights.push(
        `Difficulty index eased from ${first.difficultyIndex} (${first.year}) to ${last.difficultyIndex} (${last.year}), rewarding speed and accuracy.`
      );
    } else {
      insights.push(
        `Overall paper difficulty remained stable around ${(
          trends.reduce((s, t) => s + t.difficultyIndex, 0) / trends.length
        ).toFixed(2)}/3.0 across ${first.year}–${last.year}.`
      );
    }
  }

  const momentum = computeChapterMomentum(exam, questions, years);
  const topRising = momentum.find((m) => m.direction === 'Rising');
  if (topRising) {
    insights.push(
      `${topRising.chapterName} shows rising momentum (+${topRising.deltaMarks} marks/year avg in recent papers).`
    );
  }

  return insights;
}
