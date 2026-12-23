import type { CourseId } from '@/content/types';
import { blueprintOf, OBJECTIVE_PAPER, WRITTEN_PAPER, type BlueprintChapter } from '@/content/blueprint';
import { roundTo } from '@/engine/math/money';
import { CONFIG } from '@/learning/config';
import { marksFor, type MockQuestionResult, type MockResult, type MockTally } from '@/learning/mockState';

/**
 * The exam's time for one multiple-choice question, in ms: 72 s where the paper has nothing else, and its marks' share
 * of the three hours in a paper with written answers.
 */
export const paceMs = (started: { written?: unknown }): number =>
  started.written ? (WRITTEN_PAPER.minutes * 60_000 * WRITTEN_PAPER.marksEach) / 100 : CONFIG.mock.msPerQuestion;

/** A group's tally with its question count and the marks they carry. */
export type Marks = MockTally & { questions: number; outOf: number };

const withCount = (t: MockTally): Marks => {
  const questions = t.right + t.wrong + t.skipped;
  return { ...t, questions, outOf: questions * OBJECTIVE_PAPER.marksEach };
};

/** Share of the marks a group earned. */
const share = (m: Marks) => m.earned / m.outOf;

export const chapterOf = (courseId: CourseId, chapterId: string): BlueprintChapter | undefined =>
  blueprintOf(courseId).find((c) => c.id === chapterId);

/** The sections of the paper in order, each with its modules in this mock; null when the paper has fewer than two. */
export function partMarks(courseId: CourseId, result: MockResult): { part: string; marks: Marks | null; chapters: (Marks & { chapterId: string })[] }[] | null {
  const parts = [...new Set(blueprintOf(courseId).map((c) => c.part))];
  if (parts.length < 2) return null;
  return parts.map((part) => {
    const chapters = result.byChapter.filter((c) => chapterOf(courseId, c.chapterId)?.part === part).map((c) => ({ ...withCount(c), chapterId: c.chapterId }));
    if (chapters.length === 0) return { part, marks: null, chapters };
    const right = chapters.reduce((n, c) => n + c.right, 0);
    const wrong = chapters.reduce((n, c) => n + c.wrong, 0);
    const skipped = chapters.reduce((n, c) => n + c.skipped, 0);
    return { part, marks: withCount({ right, wrong, skipped, earned: marksFor(right) }), chapters };
  });
}

/** Every chapter of the paper with its marks, in paper order. */
export const chapterMarks = (result: MockResult): (Marks & { chapterId: string })[] => result.byChapter.map((c) => ({ ...withCount(c), chapterId: c.chapterId }));

/**
 * The `count` (`CONFIG.mock.weakestChapters` unless given) chapters that kept the smallest share of
 * their marks (only those that lost some), the weakest first, each with its weakest topic: the topic
 * that kept the smallest share. Ties go to the earlier in the paper.
 */
export function weakestChapters(result: MockResult, count: number = CONFIG.mock.weakestChapters): { chapterId: string; topicId: string }[] {
  const chapters = chapterMarks(result).filter((c) => c.earned < c.outOf);
  const order = [...chapters].sort((a, b) => share(a) - share(b) || chapters.indexOf(a) - chapters.indexOf(b));
  const topicChapter = new Map(result.perQuestion.map((q) => [q.topicId, q.chapterId]));
  return order.slice(0, count).map(({ chapterId }) => {
    const topics = result.byTopic.filter((t) => topicChapter.get(t.topicId) === chapterId).map((t) => ({ topicId: t.topicId, ...withCount(t) }));
    const weakest = [...topics].sort((a, b) => share(a) - share(b) || topics.indexOf(a) - topics.indexOf(b))[0];
    return { chapterId, topicId: weakest?.topicId ?? '' };
  });
}

/**
 * Average seconds over the questions of `rows` that were visited (time spent above 0), or null when
 * none was. A question never opened has no time, and counting it as 0 s would make a chapter look
 * fast when it was only not reached.
 */
function visitedSeconds(rows: readonly MockQuestionResult[]): number | null {
  const visited = rows.filter((q) => q.msSpent > 0);
  return visited.length === 0 ? null : Math.round(visited.reduce((n, q) => n + q.msSpent, 0) / visited.length / 1000);
}

/**
 * Seconds a question in each chapter, in paper order: the average over its visited questions only
 * (see `visitedSeconds`), null when none was reached. A chapter is flagged slow when its average is
 * above the exam's pace (`paceMs`), and only the `CONFIG.mock.slowChapters`
 * slowest such chapters are; ties go to the earlier in the paper.
 */
export function chapterTimes(result: MockResult, pace: number = CONFIG.mock.msPerQuestion / 1000): { chapterId: string; questions: number; seconds: number | null; slow: boolean }[] {
  const rows = chapterMarks(result).map(({ chapterId, questions }) => ({
    chapterId,
    questions,
    seconds: visitedSeconds(result.perQuestion.filter((q) => q.chapterId === chapterId)),
  }));
  const slowest = new Set(
    rows
      .filter((r) => r.seconds !== null && r.seconds > pace)
      .sort((a, b) => (b.seconds as number) - (a.seconds as number) || rows.indexOf(a) - rows.indexOf(b))
      .slice(0, CONFIG.mock.slowChapters)
      .map((r) => r.chapterId),
  );
  return rows.map((r) => ({ ...r, slow: slowest.has(r.chapterId) }));
}

/** Seconds a question over the whole paper: the average over its visited questions, null when none was. */
export const paperSeconds = (rows: readonly MockQuestionResult[]): number | null => visitedSeconds(rows);

/** A small tag beside a question or chapter: words on a soft chip. */
export const TAG = 'rounded-full border border-divider bg-surface-2 px-2 py-0.5 text-xs font-semibold';

/** "45 s" or "2 min 5 s". */
export function durationText(ms: number): string {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;
}

/** A mark to two places at most, with a true minus sign: "11", "7.75", "−1.5". */
export const markText = (n: number): string => {
  const r = roundTo(n, 2);
  return r < 0 ? `−${-r}` : String(r);
};
