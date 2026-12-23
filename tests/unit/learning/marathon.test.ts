import { beforeAll, describe, expect, it } from 'vitest';
import type { Question, Response as Answer } from '@/content/types';
import { conceptKey } from '@/learning/conceptKey';
import { CONFIG } from '@/learning/config';
import { loadTopic, type LoadedTopic } from '@/learning/load';
import {
  bestMarathonRun,
  conceptWeight,
  isNewBestRun,
  marathonDifficulty,
  marathonLevelId,
  marathonRuns,
  nextMarathonBatch,
  scopeConcepts,
  type MarathonRun,
  type MarathonScope,
} from '@/learning/marathon';
import { deriveProgress, type Progress } from '@/learning/progress';
import type { StoredEvent } from '@/storage/types';
import { marathonHref, parseDifficulty, type MarathonChoice } from '@/ui/practice/marathon/marathonQuery';
import { practiceTarget } from '@/ui/practice/practiceTarget';

let a09: LoadedTopic;
let a11: LoadedTopic;
let q05: LoadedTopic;

beforeAll(async () => {
  [a09, a11, q05] = await Promise.all([loadTopic('A09'), loadTopic('A11'), loadTopic('Q05')]);
});

const NOW = Date.UTC(2026, 9, 19, 6, 0, 0);
const NO_PROGRESS: Progress = deriveProgress([], NOW, { courseId: 'P02', tz: 'Asia/Kolkata' });

const right = (n: number) => Array.from({ length: n }, () => ({ correct: true }));
const miss = { correct: false };

function scopeOf(over: Partial<MarathonScope> = {}): MarathonScope {
  return { courseId: 'P02', topicIds: ['A09'], conceptKeys: null, difficulty: 'mixed', ...over };
}

interface Served {
  question: Question;
  answered: { questionId: string; conceptKey: string; correct: boolean };
}

/** Plays a run by asking for a batch each time the last one is answered, until `limit` questions or the run ends. */
function play(
  scope: MarathonScope,
  packs: LoadedTopic[],
  limit: number,
  correct: (q: Question, position: number) => boolean = () => true,
  progress: Progress = NO_PROGRESS,
  seed = 'L1:marathon:1',
): Served[] {
  const served: Served[] = [];
  while (served.length < limit) {
    const batch = nextMarathonBatch(scope, packs, progress, served.map((s) => s.answered), seed);
    if (batch.length === 0) break;
    for (const question of batch) {
      served.push({
        question,
        answered: { questionId: question.id, conceptKey: conceptKey(question.topicId, question.conceptId), correct: correct(question, served.length) },
      });
    }
  }
  return served;
}

describe('marathonLevelId', () => {
  it('names the one topic, or the paper for several', () => {
    expect(marathonLevelId({ courseId: 'P02', topicIds: ['A09'] })).toBe('practice:marathon:A09');
    expect(marathonLevelId({ courseId: 'P02', topicIds: ['A09', 'A11'] })).toBe('practice:marathon:P02');
    expect(marathonLevelId({ courseId: 'P03', topicIds: ['Q05'] })).toBe('practice:marathon:Q05');
    expect(marathonLevelId({ courseId: 'P03', topicIds: ['Q05', 'Q06'] })).toBe('practice:marathon:P03');
  });
});

describe('marathonDifficulty', () => {
  it('a skip or a timeout counts as a miss for the difficulty', () => {
    const skip = { correct: false, unanswered: true };
    expect(marathonDifficulty([...right(2), skip])).toBe('easy');
    expect(marathonDifficulty([...right(4), skip])).toBe('medium');
    // It also breaks a run of right answers.
    expect(marathonDifficulty([...right(1), skip, ...right(1)])).toBe('easy');
  });

  it('difficulty climbs after two right and drops after a miss', () => {
    expect(marathonDifficulty([])).toBe('easy');
    expect(marathonDifficulty(right(1))).toBe('easy');
    expect(marathonDifficulty(right(2))).toBe('medium');
    expect(marathonDifficulty(right(4))).toBe('complex');
    expect(marathonDifficulty(right(9))).toBe('complex');
    expect(marathonDifficulty([...right(4), miss])).toBe('medium');
    expect(marathonDifficulty([...right(2), miss])).toBe('easy');
    expect(marathonDifficulty([miss])).toBe('easy');
    // A miss also starts the count of right answers again.
    expect(marathonDifficulty([...right(1), miss, ...right(1)])).toBe('easy');
    expect(marathonDifficulty([...right(2), miss, ...right(2)])).toBe('medium');
  });
});

describe('conceptWeight', () => {
  const key = conceptKey('A09', 'c1');
  const { missBoost, correctRelief, floor } = CONFIG.marathon.weight;

  it("a miss raises the concept's weight for the rest of the run", () => {
    const before = conceptWeight(key, 40, []);
    expect(before).toBe(101 - 40);
    expect(conceptWeight(key, 40, [{ conceptKey: key, correct: false }])).toBe(before + missBoost);
    expect(conceptWeight(key, 40, [{ conceptKey: key, correct: false }, { conceptKey: key, correct: false }])).toBe(before + 2 * missBoost);
  });

  it('a skip or a timeout leaves the weight as it was: unanswered is not evidence of weakness', () => {
    expect(conceptWeight(key, 40, [{ conceptKey: key, correct: false, unanswered: true }])).toBe(101 - 40);
    const { missBoost } = CONFIG.marathon.weight;
    expect(
      conceptWeight(key, 40, [
        { conceptKey: key, correct: false, unanswered: true },
        { conceptKey: key, correct: false },
      ]),
    ).toBe(101 - 40 + missBoost);
  });

  it('a right answer lowers it, other concepts do not count, and it never falls below the floor', () => {
    expect(conceptWeight(key, 40, [{ conceptKey: key, correct: true }])).toBe(101 - 40 - correctRelief);
    expect(conceptWeight(key, 40, [{ conceptKey: conceptKey('A09', 'c2'), correct: false }])).toBe(101 - 40);
    const many = Array.from({ length: 20 }, () => ({ conceptKey: key, correct: true }));
    expect(conceptWeight(key, 95, many)).toBe(floor);
  });
});

describe('nextMarathonBatch', () => {
  it('serves up to a batch of questions of the scope, and the same ones for the same run', () => {
    const batch = nextMarathonBatch(scopeOf(), [a09], NO_PROGRESS, [], 'L1:marathon:1');
    expect(batch).toHaveLength(CONFIG.marathon.batch);
    for (const q of batch) expect(q.topicId).toBe('A09');
    expect(nextMarathonBatch(scopeOf(), [a09], NO_PROGRESS, [], 'L1:marathon:1').map((q) => q.id)).toEqual(batch.map((q) => q.id));
    expect(nextMarathonBatch(scopeOf(), [a09], NO_PROGRESS, [], 'L1:marathon:2').map((q) => q.id)).not.toEqual(batch.map((q) => q.id));
  });

  it('never repeats a question within a run, and keeps to the topics of the scope', () => {
    const run = play(scopeOf({ topicIds: ['A09', 'A11'] }), [a09, a11], 60);
    expect(run).toHaveLength(60);
    expect(new Set(run.map((s) => s.question.id)).size).toBe(60);
    expect(new Set(run.map((s) => s.question.topicId))).toEqual(new Set(['A09', 'A11']));
    // Packs outside the scope are never used.
    const only = play(scopeOf({ topicIds: ['A11'] }), [a09, a11], 10);
    expect(only.every((s) => s.question.topicId === 'A11')).toBe(true);
  });

  it('starts easy and moves with the answers', () => {
    const every = CONFIG.marathon.handwrittenEvery;
    const generated = (run: Served[]) => run.filter((_s, i) => (i + 1) % every !== 0);
    const wrong = play(scopeOf(), [a09], 15, () => false);
    expect(generated(wrong).every((s) => s.question.difficulty === 'easy')).toBe(true);
    const good = play(scopeOf(), [a09], 20, () => true);
    expect(good[0]?.question.difficulty).toBe('easy');
    expect(good.some((s) => s.question.difficulty === 'complex')).toBe(true);
  });

  it('fixed difficulty serves only that difficulty', () => {
    for (const difficulty of ['easy', 'medium', 'complex'] as const) {
      const run = play(scopeOf({ difficulty }), [a09], 25, (_q, i) => i % 4 !== 0);
      expect(run).toHaveLength(25);
      expect(run.every((s) => s.question.difficulty === difficulty)).toBe(true);
    }
  });

  it('a mixed run falls back to the nearest difficulty the scope has', () => {
    // With no complex question in the scope, a run that has climbed to complex is served the nearest, medium.
    const noComplex: LoadedTopic = {
      pack: { ...a09.pack, handwritten: a09.pack.handwritten.filter((q) => q.difficulty !== 'complex') },
      templates: a09.templates.filter((t) => t.difficulty !== 'complex'),
    };
    expect(noComplex.templates.some((t) => t.difficulty === 'medium')).toBe(true);
    const run = play(scopeOf(), [noComplex], 24);
    expect(run.length).toBeGreaterThan(10);
    expect(run.some((s) => s.question.difficulty === 'medium')).toBe(true);
    expect(run.every((s) => s.question.difficulty !== 'complex')).toBe(true);
  });

  it('hand-written questions are mixed in every fifth question', () => {
    const every = CONFIG.marathon.handwrittenEvery;
    const handwritten = new Set(a09.pack.handwritten.map((q) => q.id));
    const run = play(scopeOf(), [a09], 4 * every);
    expect(run).toHaveLength(4 * every);
    run.forEach((s, i) => {
      expect(handwritten.has(s.question.id), `question ${i + 1}`).toBe((i + 1) % every === 0);
    });
  });

  it('keeps to the ticked sub-topics', () => {
    const keys = [conceptKey('A09', 'c4'), conceptKey('A09', 'c7')];
    const run = play(scopeOf({ conceptKeys: keys }), [a09], 30);
    expect(run.length).toBeGreaterThan(0);
    expect(run.every((s) => keys.includes(conceptKey(s.question.topicId, s.question.conceptId)))).toBe(true);
  });

  it('a batch comes short when the scope runs dry part-way through it', () => {
    const mcqs = a09.pack.handwritten.slice(0, CONFIG.marathon.batch + 2);
    expect(mcqs).toHaveLength(CONFIG.marathon.batch + 2);
    const bare: LoadedTopic = { pack: { ...a09.pack, handwritten: mcqs }, templates: [] };
    const run = play(scopeOf(), [bare], 50);
    expect(run).toHaveLength(mcqs.length);
    expect(new Set(run.map((s) => s.question.id))).toEqual(new Set(mcqs.map((q) => q.id)));
    const answeredFirst = run.slice(0, CONFIG.marathon.batch).map((s) => s.answered);
    expect(nextMarathonBatch(scopeOf(), [bare], NO_PROGRESS, answeredFirst, 'L1:marathon:1')).toHaveLength(2);
  });

  it('marathon ends cleanly when nothing is left', () => {
    const mcqs = a09.pack.handwritten.filter((q) => q.kind === 'mcq').slice(0, 2);
    expect(mcqs).toHaveLength(2);
    const bare: LoadedTopic = { pack: { ...a09.pack, handwritten: mcqs }, templates: [] };
    const scope = scopeOf();
    const first = nextMarathonBatch(scope, [bare], NO_PROGRESS, [], 'L1:marathon:1');
    expect(first).toHaveLength(2);
    const answered = first.map((q) => ({ questionId: q.id, conceptKey: conceptKey(q.topicId, q.conceptId), correct: true }));
    expect(nextMarathonBatch(scope, [bare], NO_PROGRESS, answered, 'L1:marathon:1')).toEqual([]);
    expect(play(scope, [bare], 50)).toHaveLength(2);
  });

  it('returns nothing for a scope with no question of the kind wanted', () => {
    // Fixed difficulty with no template and no hand-written question of it.
    const bare: LoadedTopic = { pack: { ...a09.pack, handwritten: [] }, templates: a09.templates.filter((t) => t.difficulty === 'easy') };
    expect(nextMarathonBatch(scopeOf({ difficulty: 'complex' }), [bare], NO_PROGRESS, [], 'x')).toEqual([]);
    expect(nextMarathonBatch(scopeOf({ topicIds: ['A11'] }), [a09], NO_PROGRESS, [], 'x')).toEqual([]);
  });
});

const LEVEL = 'practice:marathon:A09';

function attemptEvent(
  at: number,
  sessionId: string,
  outcome: 'right' | 'wrong' | 'skip' | 'timeout',
  levelId = LEVEL,
): StoredEvent<'attempt'> {
  const response: Answer =
    outcome === 'skip' ? { kind: 'skip' as const } : outcome === 'timeout' ? { kind: 'timeout' as const } : { kind: 'mcq' as const, option: outcome === 'right' ? ('b' as const) : ('a' as const) };
  return {
    learnerId: 'L1',
    courseId: 'P02',
    type: 'attempt',
    at,
    payload: {
      sessionId,
      levelId,
      questionId: `${sessionId}:${at}`,
      templateId: 'A09.t1',
      topicId: 'A09',
      conceptId: 'c1',
      kind: 'mcq',
      difficulty: 'easy',
      response,
      result: { correct: outcome === 'right', score: outcome === 'right' ? 1 : 0, maxScore: 1 },
      hintsUsed: 0,
      ms: 1000,
    },
  };
}

const runOf = (over: Partial<MarathonRun>): MarathonRun => ({ sessionId: 's', levelId: LEVEL, answered: 0, correct: 0, at: 0, ...over });

describe('marathonRuns', () => {
  it('runs group by session', () => {
    const events = [
      attemptEvent(1, 's1', 'right'),
      attemptEvent(2, 's1', 'wrong'),
      attemptEvent(3, 's2', 'right'),
      attemptEvent(4, 's1', 'right'),
      attemptEvent(5, 's3', 'right', 'practice:marathon:A11'),
      attemptEvent(6, 's4', 'right', 'practice:smart:P02'),
      { ...attemptEvent(7, 's5', 'right'), type: 'xp', payload: { amount: 5, reason: 'answer' } } as StoredEvent,
    ];
    const runs = marathonRuns(events, LEVEL);
    expect(runs.map((r) => r.sessionId)).toEqual(['s1', 's2']);
    expect(runs[0]).toEqual({ sessionId: 's1', levelId: LEVEL, answered: 3, correct: 2, at: 4 });
    expect(runs[1]).toEqual({ sessionId: 's2', levelId: LEVEL, answered: 1, correct: 1, at: 3 });
    expect(marathonRuns(events, 'practice:marathon:Q05')).toEqual([]);
  });

  it('a skip or a timeout is not answered and costs nothing', () => {
    const [run] = marathonRuns([attemptEvent(1, 's', 'right'), attemptEvent(2, 's', 'skip'), attemptEvent(3, 's', 'timeout'), attemptEvent(4, 's', 'wrong')], LEVEL);
    expect(run).toMatchObject({ answered: 2, correct: 1 });
  });
});

describe('bestMarathonRun', () => {
  it('best run counts right answers', () => {
    const few = runOf({ sessionId: 'few', answered: 4, correct: 4 });
    const many = runOf({ sessionId: 'many', answered: 30, correct: 20 });
    expect(bestMarathonRun([few, many])).toBe(many);
    expect(bestMarathonRun([])).toBeNull();
    // Tied on right answers: the one that needed fewer answers, then the earlier.
    const tidy = runOf({ sessionId: 'tidy', answered: 20, correct: 20 });
    expect(bestMarathonRun([many, tidy])).toBe(tidy);
    const twin = runOf({ sessionId: 'twin', answered: 20, correct: 20 });
    expect(bestMarathonRun([tidy, twin])).toBe(tidy);
  });
});

describe('isNewBestRun', () => {
  it('new best run is the one that beats every run before it', () => {
    const first = runOf({ sessionId: 'first', answered: 10, correct: 6 });
    const better = runOf({ sessionId: 'better', answered: 12, correct: 9 });
    const worse = runOf({ sessionId: 'worse', answered: 12, correct: 5 });
    expect(isNewBestRun([first, better], 'better')).toBe(true);
    expect(isNewBestRun([first, worse], 'worse')).toBe(false);
    // The first run beats nothing: there is no run before it.
    expect(isNewBestRun([first], 'first')).toBe(false);
    // A run with no stored answers is not a new best.
    expect(isNewBestRun([first], 'missing')).toBe(false);
  });

  it('a tie beats the best only with fewer answers', () => {
    const best = runOf({ sessionId: 'best', answered: 10, correct: 8 });
    const twin = runOf({ sessionId: 'twin', answered: 10, correct: 8 });
    const tidier = runOf({ sessionId: 'tidier', answered: 8, correct: 8 });
    expect(isNewBestRun([best, twin], 'twin')).toBe(false);
    expect(isNewBestRun([best, tidier], 'tidier')).toBe(true);
  });

  it('reads the new best from stored events, where a skip costs nothing', () => {
    const events = [
      attemptEvent(1, 's1', 'right'),
      attemptEvent(2, 's1', 'wrong'),
      attemptEvent(3, 's2', 'right'),
      attemptEvent(4, 's2', 'skip'),
      attemptEvent(5, 's2', 'right'),
    ];
    expect(isNewBestRun(marathonRuns(events, LEVEL), 's2')).toBe(true);
    expect(isNewBestRun(marathonRuns(events, LEVEL), 's1')).toBe(false);
  });
});

describe('marathon query', () => {
  const Q_PROGRESS = deriveProgress([], NOW, { courseId: 'P03', tz: 'Asia/Kolkata' });
  const targetOf = (choice: MarathonChoice) => {
    const url = new URL(marathonHref(choice), 'http://localhost');
    expect(url.pathname).toBe('/practice/play/');
    return practiceTarget(url.searchParams.get('mode'), url.searchParams.get('scope'), url.searchParams);
  };

  it('a one-topic choice survives the link: sub-topics and difficulty', async () => {
    const concepts = scopeConcepts(q05).slice(0, 2).map((c) => c.id);
    expect(concepts).toHaveLength(2);
    const target = targetOf({ scope: 'Q05', concepts, difficulty: 'medium' });
    expect(target?.levelId).toBe('practice:marathon:Q05');
    expect(target?.course.id).toBe('P03');
    const loaded = await target?.load(Q_PROGRESS);
    const plan = loaded?.planner(Q_PROGRESS, 'L1:marathon:q');
    const served = [...(plan?.questions ?? []), ...(loaded?.endless?.nextBatch([], 'L1:marathon:q2') ?? [])];
    expect(served.length).toBeGreaterThan(0);
    for (const q of served) {
      expect(q.difficulty).toBe('medium');
      expect(concepts).toContain(q.conceptId);
    }
  });

  it('a paper choice with every sub-topic and mixed difficulty survives the link', () => {
    const choice: MarathonChoice = { scope: 'P02', concepts: null, difficulty: 'mixed' };
    const params = new URL(marathonHref(choice), 'http://localhost').searchParams;
    expect(params.has('concepts')).toBe(false);
    expect(parseDifficulty(params.get('difficulty'))).toBe('mixed');
    expect(targetOf(choice)?.levelId).toBe('practice:marathon:P02');
  });

  it('parses a missing difficulty as mixed and refuses links the app does not know', () => {
    expect(parseDifficulty(null)).toBe('mixed');
    expect(parseDifficulty('complex')).toBe('complex');
    expect(parseDifficulty('hard')).toBeNull();
    const at = (query: string) => {
      const params = new URLSearchParams(query);
      return practiceTarget('marathon', params.get('scope'), params);
    };
    expect(at('scope=A09&difficulty=hard')).toBeNull();
    // Sub-topics the topic does not have.
    expect(at('scope=Q05&concepts=nope')).toBeNull();
    expect(at('scope=Z99')).toBeNull();
    expect(at('scope=A09')?.levelId).toBe('practice:marathon:A09');
  });
});

describe('scope helpers', () => {
  it('scopeConcepts lists the concepts that have something to serve', () => {
    const served = new Set([...a09.pack.handwritten, ...a09.templates].map((x) => x.conceptId));
    const listed = scopeConcepts(a09).map((c) => c.id);
    expect(listed.length).toBeGreaterThan(0);
    expect(listed).toEqual(a09.pack.concepts.filter((c) => served.has(c.id)).map((c) => c.id));
    // A concept with nothing to serve is left out.
    const bare: LoadedTopic = { pack: { ...a09.pack, handwritten: a09.pack.handwritten.filter((q) => q.conceptId === 'c1') }, templates: [] };
    expect(scopeConcepts(bare).map((c) => c.id)).toEqual(['c1']);
    for (const c of scopeConcepts(a09)) expect(c.title.length).toBeGreaterThan(0);
  });
});
