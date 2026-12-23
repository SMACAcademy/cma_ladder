import { describe, expect, it } from 'vitest';
import { PAPER_IDS } from '@/content/courseMap';
import type { CourseId } from '@/content/types';
import { deriveStats } from '@/learning/stats';
import type { StoredEvent } from '@/storage/types';

const TZ = 'Asia/Kolkata';
const L = 'learner-1';
/** 2026-10-17 10:00 UTC = 15:30 in Kolkata. */
const NOW = Date.UTC(2026, 9, 17, 10, 0, 0);
const HOUR = 3_600_000;

function attempt(
  at: number,
  courseId: CourseId,
  correct: boolean,
  { sessionId = 's1', levelId = `${courseId}01.L03`, learnerId = L }: { sessionId?: string; levelId?: string; learnerId?: string } = {},
): StoredEvent<'attempt'> {
  return {
    learnerId,
    courseId,
    type: 'attempt',
    at,
    payload: {
      sessionId,
      levelId,
      questionId: `q-${at}`,
      templateId: 't1',
      conceptId: 'c1',
      kind: 'mcq',
      difficulty: 'easy',
      response: { kind: 'mcq', option: 'a' },
      result: { correct, score: correct ? 1 : 0, maxScore: 1 },
      hintsUsed: 0,
      ms: 1000,
    },
  };
}

function levelResult(at: number, levelId: string, courseId: CourseId = 'P02', sessionId = `s-${at}`): StoredEvent<'level_result'> {
  return {
    learnerId: L,
    courseId,
    type: 'level_result',
    at,
    payload: { sessionId, levelId, score: 4, max: 5, passed: true, stars: 2, questionIds: [] },
  };
}

function xp(at: number, amount: number): StoredEvent<'xp'> {
  return { learnerId: L, courseId: 'P02', type: 'xp', at, payload: { amount, reason: 'answer' } };
}

describe('deriveStats', () => {
  it('is empty with no events', () => {
    const stats = deriveStats([], L, TZ);
    expect(stats.answered).toBe(0);
    expect(stats.correct).toBe(0);
    expect(stats.accuracy).toBeNull();
    for (const id of PAPER_IDS) {
      expect(stats.byPaper[id]).toEqual({ answered: 0, correct: 0, accuracy: null });
    }
    expect(stats.activity).toEqual([]);
    expect(stats.xpByDay).toEqual({});
  });

  it('counts answers and accuracy in total and per paper', () => {
    const stats = deriveStats(
      [attempt(NOW, 'P02', true), attempt(NOW + 1, 'P02', true), attempt(NOW + 2, 'P02', false), attempt(NOW + 3, 'P03', false)],
      L,
      TZ,
    );
    expect(stats.answered).toBe(4);
    expect(stats.correct).toBe(2);
    expect(stats.accuracy).toBe(0.5);
    expect(stats.byPaper.P02.answered).toBe(3);
    expect(stats.byPaper.P02.correct).toBe(2);
    expect(stats.byPaper.P02.accuracy).toBeCloseTo(0.667, 3);
    expect(stats.byPaper.P03).toEqual({ answered: 1, correct: 0, accuracy: 0 });
    expect(stats.byPaper.P01.accuracy).toBeNull();
    expect(stats.byPaper.P04.accuracy).toBeNull();
  });

  it('lists every level result, newest first', () => {
    const stats = deriveStats(
      [levelResult(NOW, 'A06.L03'), attempt(NOW + 1, 'P02', true), levelResult(NOW + 2 * HOUR, 'Q05.L04', 'P03'), levelResult(NOW + HOUR, 'A06.L04')],
      L,
      TZ,
    );
    expect(stats.activity.map((a) => a.levelId)).toEqual(['Q05.L04', 'A06.L04', 'A06.L03']);
    expect(stats.activity[0]).toEqual({
      at: NOW + 2 * HOUR,
      courseId: 'P03',
      levelId: 'Q05.L04',
      score: 4,
      max: 5,
      stars: 2,
      passed: true,
    });
  });

  it('counts only the requested learner', () => {
    const other = 'learner-2';
    const stats = deriveStats(
      [
        attempt(NOW, 'P02', true),
        attempt(NOW + 1, 'P02', true, { learnerId: other }),
        attempt(NOW + 2, 'P03', false, { learnerId: other }),
        { ...levelResult(NOW + 3, 'A06.L03'), learnerId: other },
        { ...xp(NOW + 4, 10), learnerId: other },
        xp(NOW + 5, 5),
      ],
      L,
      TZ,
    );
    expect(stats.answered).toBe(1);
    expect(stats.correct).toBe(1);
    expect(stats.byPaper.P03.answered).toBe(0);
    expect(stats.activity).toEqual([]);
    expect(stats.xpByDay).toEqual({ '2026-10-17': 5 });
  });

  it('counts an attempt in a paper outside the exam nowhere, so the papers add up to the totals', () => {
    const stray = { ...attempt(NOW + 1, 'P02', true), courseId: 'Z' as CourseId };
    const stats = deriveStats([attempt(NOW, 'P02', false), stray], L, TZ);
    expect(stats.answered).toBe(1);
    expect(stats.correct).toBe(0);
    expect(stats.byPaper.P02).toEqual({ answered: 1, correct: 0, accuracy: 0 });
    expect(Object.keys(stats.byPaper)).toEqual([...PAPER_IDS]);
  });

  it('turns a practice session into one activity item from its attempts', () => {
    const smart = { sessionId: 'p1', levelId: 'practice:smart:P02' };
    const stats = deriveStats(
      [attempt(NOW, 'P02', true, smart), attempt(NOW + 1000, 'P02', false, smart), attempt(NOW + 2000, 'P02', true, smart)],
      L,
      TZ,
    );
    expect(stats.activity).toEqual([
      { at: NOW + 2000, courseId: 'P02', levelId: 'practice:smart:P02', score: 2, max: 3, stars: 0, passed: true },
    ]);
  });

  it('fails a practice session below half right', () => {
    const fresh = { sessionId: 'p1', levelId: 'practice:fresh:P02' };
    const stats = deriveStats([attempt(NOW, 'P02', true, fresh), attempt(NOW + 1, 'P02', false, fresh), attempt(NOW + 2, 'P02', false, fresh)], L, TZ);
    expect(stats.activity[0]).toMatchObject({ score: 1, max: 3, passed: false });
  });

  it('merges practice sessions and ladder levels newest first', () => {
    const smart = { sessionId: 'p1', levelId: 'practice:smart:P02' };
    const marathon = { sessionId: 'p2', levelId: 'practice:marathon:P03' };
    const stats = deriveStats(
      [
        attempt(NOW, 'P02', true, smart),
        attempt(NOW + 1000, 'P02', true, smart),
        levelResult(NOW + HOUR, 'A06.L03'),
        attempt(NOW + 2 * HOUR, 'P03', false, marathon),
        attempt(NOW + 3 * HOUR, 'P03', true, marathon),
      ],
      L,
      TZ,
    );
    expect(stats.activity.map((a) => [a.levelId, a.at])).toEqual([
      ['practice:marathon:P03', NOW + 3 * HOUR],
      ['A06.L03', NOW + HOUR],
      ['practice:smart:P02', NOW + 1000],
    ]);
    expect(stats.activity[0]).toMatchObject({ courseId: 'P03', score: 1, max: 2 });
  });

  it('gives a ladder level with attempts and a result exactly one item', () => {
    const ladder = { sessionId: 'l1', levelId: 'A06.L03' };
    const stats = deriveStats(
      [attempt(NOW, 'P02', true, ladder), attempt(NOW + 1, 'P02', false, ladder), levelResult(NOW + 2, 'A06.L03', 'P02', 'l1')],
      L,
      TZ,
    );
    expect(stats.activity).toHaveLength(1);
    expect(stats.activity[0]).toMatchObject({ levelId: 'A06.L03', score: 4, max: 5, stars: 2 });
  });

  it('shows a handed-in mock paper as one item at its hand-in, with right answers of its questions and the marks earned', () => {
    const mock = { sessionId: 'm1', levelId: 'mock:m1' };
    const started: StoredEvent<'mock_started'> = {
      learnerId: L,
      courseId: 'P03',
      type: 'mock_started',
      at: NOW,
      payload: { mockId: 'm1', kind: 'sprint', courseId: 'P03', seed: 's', questionIds: ['a', 'b', 'c', 'd', 'e'], startedAt: NOW, deadline: NOW + HOUR, isFull: false },
    };
    const open: StoredEvent<'mock_started'> = { ...started, payload: { ...started.payload, mockId: 'm2' } };
    const stats = deriveStats(
      [
        started,
        open,
        { learnerId: L, courseId: 'P03', type: 'mock_submitted', at: NOW + 600, payload: { mockId: 'm1', reason: 'submit', at: NOW + 600 } },
        attempt(NOW + 600, 'P03', true, mock),
        attempt(NOW + 600, 'P03', true, mock),
        attempt(NOW + 600, 'P03', false, mock),
      ],
      L,
      TZ,
    );
    expect(stats.byPaper.P03).toMatchObject({ answered: 3, correct: 2 });
    expect(stats.activity).toEqual([
      { at: NOW + 600, courseId: 'P03', levelId: 'mock:m1', score: 2, max: 5, stars: 0, passed: false, mock: { kind: 'sprint', isFull: false, earned: 4 } },
    ]);
  });

  it('counts only a full or practice paper as passed, at the pass share of its questions; no other kind passes', () => {
    const mock = { sessionId: 'm1', levelId: 'mock:m1' };
    const startedAs = (kind: 'full' | 'sprint'): StoredEvent<'mock_started'> => ({
      learnerId: L,
      courseId: 'P03',
      type: 'mock_started',
      at: NOW,
      payload: { mockId: 'm1', kind, courseId: 'P03', seed: 's', questionIds: ['a', 'b', 'c', 'd', 'e'], startedAt: NOW, deadline: NOW + HOUR, isFull: false },
    });
    // 2 right of 5 earns 4 marks of 10: exactly the 40% pass line.
    const log = (kind: 'full' | 'sprint') => [
      startedAs(kind),
      { learnerId: L, courseId: 'P03', type: 'mock_submitted', at: NOW + 600, payload: { mockId: 'm1', reason: 'submit', at: NOW + 600 } } as StoredEvent,
      attempt(NOW + 600, 'P03', true, mock),
      attempt(NOW + 600, 'P03', true, mock),
    ];
    expect(deriveStats(log('full'), L, TZ).activity[0]).toMatchObject({ passed: true, mock: { kind: 'full', earned: 4 } });
    expect(deriveStats(log('sprint'), L, TZ).activity[0]).toMatchObject({ passed: false, mock: { kind: 'sprint', earned: 4 } });
  });

  it('sums xp per local day', () => {
    // 15:30 and 20:30 in Kolkata are the same day; 02:30 the next morning is not.
    const stats = deriveStats([xp(NOW, 10), xp(NOW + 5 * HOUR, 5), xp(NOW + 11 * HOUR, 7)], L, TZ);
    expect(stats.xpByDay).toEqual({ '2026-10-17': 15, '2026-10-18': 7 });
  });
});
