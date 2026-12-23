import { describe, expect, it } from 'vitest';
import { examWeight } from '@/content/examWeight';
import { modulesOf, syllabusOf } from '@/content/syllabus';
import type { CourseId } from '@/content/types';
import { CONFIG } from '@/learning/config';
import { conceptKey } from '@/learning/conceptKey';
import type { ConceptMastery } from '@/learning/mastery';
import { mockLevelId } from '@/learning/practiceId';
import type { Progress } from '@/learning/progress';
import { readiness, readinessStatus, type LiveTopic } from '@/learning/readiness';
import type { MockStartedPayload, StoredEvent } from '@/storage/types';

const L = 'learner-1';
const DAY = 86_400_000;
const NOW = Date.UTC(2026, 9, 25, 6, 0, 0);

function progressOf(conceptMastery: Record<string, ConceptMastery> = {}): Progress {
  return {
    xpTotal: 0,
    xpToday: 0,
    streak: 0,
    streakState: { current: 0, best: 0, freezes: 1, usedFreezeDays: [], repair: null },
    xpByDay: {},
    daysStudied: 0,
    lastActiveDay: null,
    levels: {},
    openSession: null,
    conceptMastery,
    answeredCorrectly: {},
    cards: {},
    personalBests: {},
    openMistakes: [],
    mistakesCorrected: 0,
  };
}

/** Every syllabus topic of the paper as a fixture live topic with two concepts (ruling R2: no literal counts). */
const topicsOf = (courseId: CourseId): LiveTopic[] =>
  syllabusOf(courseId).map((t) => ({ id: t.id, concepts: [{ id: 'c1' }, { id: 'c2' }] }));

/** Progress with every concept of `topics` at `value` (0–100). */
function masteryAt(topics: readonly LiveTopic[], value: number): Progress {
  const entries = topics.flatMap((t) =>
    t.concepts.map((c) => {
      const key = conceptKey(t.id, c.id);
      return [key, { key, value, raw: value, attempts: 5, lastAt: 0, fading: false }] as const;
    }),
  );
  return progressOf(Object.fromEntries(entries));
}

/** A handed-in mock of `courseId` with `right` right and `wrong` wrong answers out of `outOf` questions. */
function handedInMock(
  courseId: 'P03' | 'P04',
  at: number,
  { right, wrong, outOf, kind = 'full', mockId = `m-${at}` }: { right: number; wrong: number; outOf: number; kind?: MockStartedPayload['kind']; mockId?: string },
): StoredEvent[] {
  const questionIds = Array.from({ length: outOf }, (_, i) => `gen:${courseId}01.t:1:${i}`);
  const startedAt = at - 3_600_000;
  const started: StoredEvent<'mock_started'> = {
    learnerId: L,
    courseId,
    type: 'mock_started',
    at: startedAt,
    payload: { mockId, kind, courseId, seed: 's', questionIds, startedAt, deadline: startedAt + outOf * 72_000, isFull: kind === 'full' && outOf === 50 },
  };
  const submitted: StoredEvent<'mock_submitted'> = { learnerId: L, courseId, type: 'mock_submitted', at, payload: { mockId, reason: 'submit', at } };
  const attempts: StoredEvent<'attempt'>[] = Array.from({ length: right + wrong }, (_, i) => ({
    learnerId: L,
    courseId,
    type: 'attempt',
    at,
    payload: {
      sessionId: mockId,
      levelId: mockLevelId(mockId),
      questionId: questionIds[i] as string,
      templateId: `${courseId}01.t`,
      conceptId: 'c1',
      kind: 'mcq',
      difficulty: 'easy',
      response: { kind: 'mcq', option: 'a' },
      result: { correct: i < right, score: i < right ? 1 : 0, maxScore: 1 },
      hintsUsed: 0,
      ms: 1000,
    },
  }));
  return [started, submitted, ...attempts];
}

describe('readiness', () => {
  it('gives a band of 0–8 and below with no mastery', () => {
    for (const courseId of ['P02', 'P01', 'P03', 'P04'] as const) {
      const r = readiness(courseId, progressOf(), topicsOf(courseId), [], NOW);
      expect(r).toMatchObject({ courseId, low: 0, high: CONFIG.readiness.halfWidth, status: 'below', lastMock: null });
      expect(r.coverage).toBeCloseTo(1, 10);
    }
  });

  it('gives 52–68 and on track with every topic live at mastery 60 (of 100)', () => {
    for (const courseId of ['P02', 'P01', 'P03', 'P04'] as const) {
      const topics = topicsOf(courseId);
      const r = readiness(courseId, masteryAt(topics, 60), topics, [], NOW);
      expect(r).toMatchObject({ low: 52, high: 68, status: 'on-track' });
    }
  });

  it('weights every paper by the syllabus weight of each module, shared by its topics', () => {
    // Only the first module of Paper 3 live, at 100: the syllabus gives it 15% of the paper.
    const first = modulesOf('P03')[0]!;
    expect(first.blockWeight).toBe(15);
    const live = first.topics.map(({ id }) => ({ id, concepts: [{ id: 'c1' }] }));
    const q = readiness('P03', masteryAt(live, 100), live, [], NOW);
    expect(q.coverage).toBeCloseTo(0.15, 10);
    expect(q).toMatchObject({ low: 7, high: 23 });

    // One Paper 2 topic live at 100: its exam weight over the paper's total.
    const paper = syllabusOf('P02');
    const total = paper.reduce((sum, t) => sum + examWeight(t.id), 0);
    const one = [{ id: paper[0]!.id, concepts: [{ id: 'c1' }] }];
    const a = readiness('P02', masteryAt(one, 100), one, [], NOW);
    expect(a.coverage).toBeCloseTo(examWeight(paper[0]!.id) / total, 10);
  });

  it('shows the coverage share, and topics not live count 0 so they pull the band down', () => {
    // Modules 1 and 5 of Paper 3 carry 15% each: 30% of the paper.
    const modules = modulesOf('P03').filter((m) => m.no === 1 || m.no === 5);
    expect(modules.map((m) => m.blockWeight)).toEqual([15, 15]);
    const live = modules.flatMap((m) => m.topics.map(({ id }) => ({ id, concepts: [{ id: 'c1' }] })));
    // Mastery of 100 everywhere, live or not: only the live 30% counts.
    const all = topicsOf('P03');
    const r = readiness('P03', masteryAt(all, 100), live, [], NOW);
    expect(r.coverage).toBeCloseTo(0.3, 10);
    expect(r).toMatchObject({ low: 22, high: 38, status: 'below' });
    const full = readiness('P03', masteryAt(all, 100), all, [], NOW);
    expect(full).toMatchObject({ low: 92, high: 100, status: 'on-track' });
    expect(full.coverage).toBeCloseTo(1, 10);
  });

  it('blends a full or practice mock of the last 21 days into the centre: 60% mock, 40% projection', () => {
    const topics = topicsOf('P03');
    const progress = masteryAt(topics, 50);
    // 40 of 50 right is 80 of 100 marks: centre 0.6 × 80 + 0.4 × 50 = 68.
    const recent = handedInMock('P03', NOW - 20 * DAY, { right: 40, wrong: 4, outOf: 50 });
    const r = readiness('P03', progress, topics, recent, NOW);
    expect(r.lastMock).toEqual({ earned: 80, outOf: 100, at: NOW - 20 * DAY });
    expect(r).toMatchObject({ low: 60, high: 76, status: 'on-track' });

    // A practice paper (a full paper over fewer modules) counts by its own percentage: 15 of 30 right is 50%.
    const practice = handedInMock('P03', NOW - DAY, { right: 15, wrong: 0, outOf: 30 });
    expect(readiness('P03', progress, topics, practice, NOW)).toMatchObject({ low: 42, high: 58, lastMock: { earned: 30, outOf: 60 } });

    // Only the newest one counts.
    expect(readiness('P03', progress, topics, [...recent, ...practice], NOW).lastMock?.at).toBe(NOW - DAY);
  });

  it('leaves out a mock older than 21 days, half papers, sprints, topic tests, open mocks and other papers', () => {
    const topics = topicsOf('P03');
    const progress = masteryAt(topics, 50);
    const plain = { low: 42, high: 58, lastMock: null };
    expect(readiness('P03', progress, topics, handedInMock('P03', NOW - 21 * DAY - 1, { right: 50, wrong: 0, outOf: 50 }), NOW)).toMatchObject(plain);
    expect(readiness('P03', progress, topics, handedInMock('P03', NOW - 21 * DAY, { right: 50, wrong: 0, outOf: 50 }), NOW).lastMock).not.toBeNull();
    for (const kind of ['half', 'sprint', 'topic'] as const) {
      expect(readiness('P03', progress, topics, handedInMock('P03', NOW - DAY, { right: 20, wrong: 0, outOf: 20, kind }), NOW)).toMatchObject(plain);
    }
    const open = handedInMock('P03', NOW - DAY, { right: 0, wrong: 0, outOf: 50 }).filter((e) => e.type === 'mock_started');
    expect(readiness('P03', progress, topics, open, NOW)).toMatchObject(plain);
    expect(readiness('P03', progress, topics, handedInMock('P04', NOW - DAY, { right: 50, wrong: 0, outOf: 50 }), NOW)).toMatchObject(plain);
  });

  it('counts a practice paper only from 30 questions: a tiny sample never takes 60% of the centre', () => {
    expect(CONFIG.readiness.minMockQuestions).toBe(30);
    const topics = topicsOf('P03');
    const progress = masteryAt(topics, 50);
    // 29 of 29 right would pull the centre to 0.6 × 100 + 0.4 × 50 = 80; under the minimum it is left out.
    const tiny = handedInMock('P03', NOW - DAY, { right: 29, wrong: 0, outOf: 29 });
    expect(readiness('P03', progress, topics, tiny, NOW)).toMatchObject({ low: 42, high: 58, lastMock: null });
    const enough = handedInMock('P03', NOW - DAY, { right: 30, wrong: 0, outOf: 30 });
    expect(readiness('P03', progress, topics, enough, NOW)).toMatchObject({ low: 72, high: 88, lastMock: { earned: 60, outOf: 60 } });
    // A newer tiny paper does not hide an older one that counts.
    const older = handedInMock('P03', NOW - 3 * DAY, { right: 30, wrong: 0, outOf: 30 });
    expect(readiness('P03', progress, topics, [...older, ...tiny], NOW).lastMock?.at).toBe(NOW - 3 * DAY);
  });

  it('counts a live topic listed twice once', () => {
    const first = modulesOf('P03')[0]!;
    const live = first.topics.map(({ id }) => ({ id, concepts: [{ id: 'c1' }] }));
    const once = readiness('P03', masteryAt(live, 100), live, [], NOW);
    const twice = readiness('P03', masteryAt(live, 100), [...live, ...live], [], NOW);
    expect(twice).toEqual(once);
    expect(twice.coverage).toBeCloseTo(0.15, 10);
  });

  it('takes nothing off for wrong answers: only the right ones earn marks', () => {
    const topics = topicsOf('P04');
    // 10 right of 50 is 20 of 100 marks, whatever the 40 wrong: centre 0.6 × 20 + 0.4 × 50 = 32.
    const r = readiness('P04', masteryAt(topics, 50), topics, handedInMock('P04', NOW - DAY, { right: 10, wrong: 40, outOf: 50 }), NOW);
    expect(r.lastMock).toMatchObject({ earned: 20, outOf: 100 });
    expect(r).toMatchObject({ low: 24, high: 40, status: 'borderline' });
  });

  it('counts a repeated hand-in once', () => {
    const topics = topicsOf('P03');
    const once = handedInMock('P03', NOW - DAY, { right: 40, wrong: 0, outOf: 50, mockId: 'm1' });
    const again = handedInMock('P03', NOW - DAY, { right: 40, wrong: 0, outOf: 50, mockId: 'm1' }).slice(1);
    expect(readiness('P03', masteryAt(topics, 50), topics, [...once, ...again], NOW).lastMock?.earned).toBe(80);
  });

  it('pins the status boundaries at exactly 40', () => {
    expect(readinessStatus(39, 40 + 7)).toBe('borderline');
    expect(readinessStatus(40, 56)).toBe('on-track');
    expect(readinessStatus(23, 39)).toBe('below');
    expect(readinessStatus(24, 40)).toBe('borderline');
    // Through the projection: Paper 3 fully live at mastery 48 is 40–56, at 47 is 39–55, at 32 is 24–40, at 31 is 23–39.
    const topics = topicsOf('P03');
    expect(readiness('P03', masteryAt(topics, 48), topics, [], NOW)).toMatchObject({ low: 40, status: 'on-track' });
    expect(readiness('P03', masteryAt(topics, 47), topics, [], NOW)).toMatchObject({ low: 39, status: 'borderline' });
    expect(readiness('P03', masteryAt(topics, 32), topics, [], NOW)).toMatchObject({ high: 40, status: 'borderline' });
    expect(readiness('P03', masteryAt(topics, 31), topics, [], NOW)).toMatchObject({ high: 39, status: 'below' });
  });

  it('ignores live topics of another paper', () => {
    const a = topicsOf('P02');
    expect(readiness('P03', masteryAt(a, 100), a, [], NOW)).toMatchObject({ coverage: 0, low: 0, high: 8 });
  });
});
