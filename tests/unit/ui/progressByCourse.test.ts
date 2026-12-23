import { describe, expect, it, vi } from 'vitest';
import type { CourseId } from '@/content/types';
import { dayKey, deriveProgress } from '@/learning/progress';
import type { StoredEvent } from '@/storage';
import { createProgressByCourse } from '@/ui/store/progressByCourse';

const NOW = Date.UTC(2026, 9, 19, 6, 0, 0);
const TZ = 'Asia/Kolkata';
const COURSES: CourseId[] = ['P02', 'P01', 'P03', 'P04'];

let nextId = 0;
const event = <T extends StoredEvent['type']>(courseId: CourseId, type: T, payload: StoredEvent<T>['payload'], at = NOW - 1000): StoredEvent<T> => ({
  id: ++nextId,
  learnerId: 'u1',
  courseId,
  type,
  at,
  payload,
});

const xp = (courseId: CourseId, amount: number, at?: number) => event(courseId, 'xp', { amount, reason: 'answer' }, at);
const attempt = (courseId: CourseId, topicId: string, correct: boolean) =>
  event(courseId, 'attempt', {
    sessionId: 's1',
    levelId: `${topicId}.L03`,
    questionId: `q${nextId}`,
    templateId: `${topicId}.t`,
    topicId,
    conceptId: 'c1',
    kind: 'mcq',
    difficulty: 'easy',
    response: { kind: 'mcq', option: 'a' },
    result: { correct, score: correct ? 1 : 0, maxScore: 1 },
    hintsUsed: 0,
    ms: 1000,
  });

/** Counts the courses each derive call was made for. */
function spied() {
  const derive = vi.fn(deriveProgress);
  const calledFor = () => derive.mock.calls.map((c) => c[2]?.courseId);
  const byCourse = createProgressByCourse(derive);
  // Each paper is derived when it is first read, so these read the four papers of the tests.
  const progressOf: typeof byCourse = (...args) => {
    const papers = byCourse(...args);
    for (const id of COURSES) void papers[id];
    return papers;
  };
  return { derive, calledFor, progressOf };
}

describe('createProgressByCourse', () => {
  const events = [attempt('P02', 'A09', true), xp('P02', 10), attempt('P03', 'Q05', false), xp('P03', 5), attempt('P03', 'Q05', true)];

  it('gives each paper the progress that deriving from all the events gives', () => {
    const { progressOf } = spied();
    const got = progressOf('u1', events, NOW, TZ);
    for (const courseId of COURSES) expect(got[courseId]).toEqual(deriveProgress(events, NOW, { courseId, tz: TZ }));
    // xp and the streak belong to the learner, not to a paper.
    expect(got.P01.xpTotal).toBe(15);
    expect(got.P02.xpToday).toBe(15);
  });

  it('derives a paper only when it is read', () => {
    const derive = vi.fn(deriveProgress);
    const papers = createProgressByCourse(derive)('u1', events, NOW, TZ);
    expect(derive).not.toHaveBeenCalled();
    void papers.P03;
    void papers.P03;
    expect(derive.mock.calls.map((c) => c[2]?.courseId)).toEqual(['P03']);
  });

  it('derives a paper only from its own events (and the xp and results that count for the learner)', () => {
    const { derive, progressOf } = spied();
    progressOf('u1', events, NOW, TZ);
    expect(derive).toHaveBeenCalledTimes(4);
    const byCourse = new Map(derive.mock.calls.map((c) => [c[2]?.courseId, c[0]]));
    const attemptsIn = (c: CourseId) => (byCourse.get(c) ?? []).filter((e) => e.type === 'attempt').map((e) => e.courseId);
    expect(attemptsIn('P02')).toEqual(['P02']);
    expect(attemptsIn('P03')).toEqual(['P03', 'P03']);
    expect(attemptsIn('P01')).toEqual([]);
  });

  it('switching to another paper does not re-derive the unchanged ones', () => {
    const { derive, progressOf } = spied();
    const first = progressOf('u1', events, NOW, TZ);
    derive.mockClear();
    // A new snapshot with the same log (what a paper switch reads): a new array, a later read time.
    const second = progressOf('u1', [...events], NOW + 5000, TZ);
    expect(derive).not.toHaveBeenCalled();
    for (const courseId of COURSES) expect(second[courseId]).toBe(first[courseId]);
  });

  it('re-derives only the paper whose events changed', () => {
    const { derive, calledFor, progressOf } = spied();
    const first = progressOf('u1', events, NOW, TZ);
    derive.mockClear();
    // An answer from long ago: it cannot change a streak repair, so the other papers are not derived again.
    const more = [...events, { ...attempt('P02', 'A09', true), at: NOW - 30 * 86_400_000 }];
    const next = progressOf('u1', more, NOW + 1000, TZ);
    expect(calledFor()).toEqual(['P02']);
    expect(next.P02).not.toBe(first.P02);
    expect(next.P02.conceptMastery['A09:c1']?.attempts).toBe(2);
    for (const courseId of ['P01', 'P03', 'P04'] as const) expect(next[courseId]).toBe(first[courseId]);
  });

  it('xp and results earned in another paper still reach every paper', () => {
    const { calledFor, derive, progressOf } = spied();
    progressOf('u1', events, NOW, TZ);
    derive.mockClear();
    const next = progressOf('u1', [...events, xp('P03', 20)], NOW + 1000, TZ);
    expect(calledFor().sort()).toEqual(['P01', 'P02', 'P03', 'P04']);
    expect(next.P02.xpToday).toBe(35);
  });

  it('an answer given today in one paper reaches the other papers (it counts towards a repair)', () => {
    const { calledFor, derive, progressOf } = spied();
    progressOf('u1', events, NOW, TZ);
    derive.mockClear();
    const next = progressOf('u1', [...events, attempt('P02', 'A09', true)], NOW + 1000, TZ);
    expect(calledFor().sort()).toEqual(['P01', 'P02', 'P03', 'P04']);
    expect(next.P01.xpToday).toBe(15);
  });

  it('answers in another paper repair the streak in this one (real derivation)', () => {
    const DAY = 86_400_000;
    const lost = [9, 8, 7].map((n) => xp('P02', 10, NOW - n * DAY));
    const base = [...lost, xp('P02', 10)];
    const progressOf = createProgressByCourse();
    const before = progressOf('u1', base, NOW, TZ);
    expect(before.P02.streak).toBe(1);
    expect(before.P02.streakState.repair).toMatchObject({ length: 3, answersToday: 0 });
    const answers = Array.from({ length: 15 }, () => attempt('P01', 'L01', true));
    const after = progressOf('u1', [...base, ...answers], NOW + 1000, TZ);
    expect(after.P02.streak).toBe(4);
    expect(after.P02.streakState.repair).toBeNull();
    // The paper that answered sees the same repair, and a fresh derivation agrees.
    expect(after.P01.streak).toBe(4);
    expect(after.P02).toEqual(deriveProgress([...base, ...answers].filter((e) => e.courseId === 'P02' || e.type === 'xp'), NOW + 1000, { courseId: 'P02', tz: TZ, foreignAnswers: { [dayKey(NOW, TZ)]: 15 } }));
  });

  it('starts again for another learner, another day or another timezone', () => {
    const { derive, progressOf } = spied();
    progressOf('u1', events, NOW, TZ);
    derive.mockClear();
    progressOf('u2', events, NOW, TZ);
    expect(derive).toHaveBeenCalledTimes(4);
    derive.mockClear();
    progressOf('u2', events, NOW + 24 * 3_600_000, TZ);
    expect(derive).toHaveBeenCalledTimes(4);
    derive.mockClear();
    progressOf('u2', events, NOW + 24 * 3_600_000, 'UTC');
    expect(derive).toHaveBeenCalledTimes(4);
  });

  it('derives every time when events have no ids', () => {
    const { derive, progressOf } = spied();
    const unnumbered = events.map((e) => {
      const copy = { ...e };
      delete copy.id;
      return copy;
    });
    progressOf('u1', unnumbered, NOW, TZ);
    progressOf('u1', unnumbered, NOW, TZ);
    expect(derive).toHaveBeenCalledTimes(8);
  });
});

describe('createProgressByCourse across local midnight', () => {
  it('derives again when the learner’s day changes inside the same UTC hour', () => {
    const { derive, progressOf } = spied();
    const KOLKATA = 'Asia/Kolkata'; // UTC+5:30: local midnight is 18:30 UTC, in the middle of an hour
    const evening = Date.UTC(2026, 9, 19, 18, 10); // 23:40 on 19 October
    const justAfter = Date.UTC(2026, 9, 19, 18, 35); // 00:05 on 20 October
    const log = [xp('P02', 10, evening - 60_000), attempt('P02', 'A09', true)];
    const before = progressOf('u1', log, evening, KOLKATA);
    expect(before.P02.xpToday).toBe(10);
    derive.mockClear();
    // Same events, same UTC hour: only the learner's day differs.
    const after = progressOf('u1', log, justAfter, KOLKATA);
    expect(derive).toHaveBeenCalledTimes(4);
    expect(after.P02.xpToday).toBe(0);
    // A read a little later on the same local day uses the stored result.
    derive.mockClear();
    progressOf('u1', log, justAfter + 60_000, KOLKATA);
    expect(derive).not.toHaveBeenCalled();
  });
});
