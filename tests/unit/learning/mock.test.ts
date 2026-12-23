import { describe, expect, it } from 'vitest';
import { blueprintOf, largestRemainder, type BlueprintChapter } from '@/content/blueprint';
import { examWeight } from '@/content/examWeight';
import { SYLLABUS } from '@/content/syllabus';
import type { CourseId, Difficulty, Question, QuestionKind, TopicPack } from '@/content/types';
import { catalogue } from '@/generated/catalogue';
import type { Template } from '@/generators/api';
import { CONFIG } from '@/learning/config';
import { rebuildQuestions } from '@/learning/ladder';
import { loadTopic, type LoadedTopic } from '@/learning/load';
import { paperCoverage, planMock, type MockPlan } from '@/learning/mock';

// Live topics are built here as fixtures (ruling R2): which topics are written changes while the
// content batches merge, so no test below depends on it.

type Mix = Partial<Record<Difficulty, number>>;
const AMPLE: Mix = { easy: 8, medium: 12, complex: 6 };
const MS = CONFIG.mock.msPerQuestion;

function fakeTemplate(topicId: string, kind: QuestionKind, difficulty: Difficulty, n: number): Template {
  return {
    id: `${topicId}.${kind}-${difficulty}-${n}`,
    topicId,
    conceptId: 'c1',
    kind,
    difficulty,
    version: 1,
    marks: 1,
    generate: (rng) =>
      ({
        prompt: [{ kind: 'p', text: `Question ${rng.int(1, 1000)}` }],
        conventions: [],
        hints: [],
        working: [],
        explanation: '',
        options: [
          { id: 'a', text: '1' },
          { id: 'b', text: '2' },
          { id: 'c', text: '3' },
          { id: 'd', text: '4' },
        ],
        answer: 'a',
        errors: [],
      }) as never,
    verify: () => true,
  };
}

/** A topic of the syllabus as if written, with `mix` MCQ templates per difficulty and `others` true/false ones. */
function fakeTopic(topicId: string, mix: Mix = AMPLE, others = 0): LoadedTopic {
  const s = SYLLABUS.find((t) => t.id === topicId);
  if (!s) throw new Error(`not in the syllabus: ${topicId}`);
  const templates: Template[] = [];
  for (const d of ['easy', 'medium', 'complex'] as const) {
    for (let n = 0; n < (mix[d] ?? 0); n++) templates.push(fakeTemplate(topicId, 'mcq', d, n));
  }
  for (let n = 0; n < others; n++) templates.push(fakeTemplate(topicId, 'tf', 'medium', n));
  const pack = {
    topic: { id: topicId, courseId: s.courseId, unitId: s.unitId, unitTitle: s.unitTitle, title: s.title, summary: '', order: 0 },
    concepts: [{ id: 'c1' }],
    lesson: [],
    cards: [],
    handwritten: [],
    ladder: [],
  } as unknown as TopicPack;
  return { pack, templates };
}

const allTopics = (courseId: CourseId, mix: Mix = AMPLE) => SYLLABUS.filter((t) => t.courseId === courseId).map((t) => fakeTopic(t.id, mix));
const chapterTopics = (chapters: readonly BlueprintChapter[], mix: Mix = AMPLE) => chapters.flatMap((c) => c.topicIds.map((id) => fakeTopic(id, mix)));
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** `gen:<templateId>:<version>:<seed>` */
const templateOf = (questionId: string) => {
  const m = /^gen:(.+):(\d+):(\d+)$/.exec(questionId);
  if (!m) throw new Error(`not a generated id: ${questionId}`);
  return m[1] as string;
};
const topicOf = (questionId: string) => templateOf(questionId).split('.')[0] as string;
const difficultyOf = (questionId: string) => templateOf(questionId).split('-')[1] as Difficulty;
const chapterOf = (courseId: CourseId, topicId: string) => blueprintOf(courseId).find((c) => c.topicIds.includes(topicId)) as BlueprintChapter;

/** The plan's ids grouped by blueprint chapter id. */
function idsByChapter(plan: MockPlan): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const id of plan.questionIds) {
    const chapter = chapterOf(plan.courseId, topicOf(id)).id;
    out.set(chapter, [...(out.get(chapter) ?? []), id]);
  }
  return out;
}

/** Every id rebuilds into the same question from its topic's templates (as the mock store will do). */
function rebuild(ids: readonly string[], topics: readonly LoadedTopic[]): Question[] {
  return ids.map((id) => {
    const topic = topics.find((t) => t.pack.topic.id === topicOf(id)) as LoadedTopic;
    const { questions, missing } = rebuildQuestions(topic.pack, topic.templates, [id]);
    expect(missing).toEqual([]);
    return questions[0] as Question;
  });
}

describe('planMock: full paper', () => {
  for (const courseId of ['P03', 'P04'] as const) {
    it(`a full Paper ${courseId === 'P03' ? 3 : 4} with every chapter live is 50 MCQs in 1 hour, chapter by chapter as the blueprint`, () => {
      const live = allTopics(courseId);
      const plan = planMock({ kind: 'full', courseId, liveTopics: live, seed: 'full-1' });
      expect(plan.kind).toBe('full');
      expect(plan.courseId).toBe(courseId);
      expect(plan.questionIds).toHaveLength(50);
      expect(new Set(plan.questionIds).size).toBe(50);
      expect(plan.durationMs).toBe(3_600_000);
      expect(plan.isFull).toBe(true);
      expect(plan.coverage).toEqual({ chaptersLive: blueprintOf(courseId).length, chaptersTotal: blueprintOf(courseId).length });
      expect(plan.byChapter).toEqual(blueprintOf(courseId).map((c) => ({ chapterId: c.id, planned: c.questions, drawn: c.questions })));
      const grouped = idsByChapter(plan);
      for (const c of blueprintOf(courseId)) expect(grouped.get(c.id)?.length, c.id).toBe(c.questions);
      // In blueprint order, chapter after chapter.
      const order = plan.questionIds.map((id) => chapterOf(courseId, topicOf(id)).id);
      expect(order).toEqual(blueprintOf(courseId).flatMap((c) => Array<string>(c.questions).fill(c.id)));
      expect(rebuild(plan.questionIds, live).every((q) => q.kind === 'mcq')).toBe(true);
    });
  }

  it('serves MCQs only: a topic with only other kinds of template does not make its chapter live', () => {
    const [first, second] = blueprintOf('P03') as [BlueprintChapter, BlueprintChapter];
    const live = [...first.topicIds.map((id) => fakeTopic(id, AMPLE, 10)), ...second.topicIds.map((id) => fakeTopic(id, {}, 10))];
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: live, seed: 's' });
    expect(plan.coverage.chaptersLive).toBe(1);
    expect(plan.questionIds).toHaveLength(first.questions);
    expect(rebuild(plan.questionIds, live).every((q) => q.kind === 'mcq')).toBe(true);
  });

  it('ignores topics of another paper', () => {
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: [...allTopics('P04')], seed: 's' });
    expect(plan.questionIds).toEqual([]);
  });
});

describe('planMock: partial paper', () => {
  it('planMock reports coverage and never pads', () => {
    const q = blueprintOf('P03');
    const liveChapters = [q[0], q[3], q[7]] as BlueprintChapter[];
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: chapterTopics(liveChapters), seed: 'partial' });
    const count = sum(liveChapters.map((c) => c.questions));
    expect(plan.questionIds).toHaveLength(count);
    expect(plan.isFull).toBe(false);
    expect(plan.durationMs).toBe(MS * count);
    expect(plan.coverage).toEqual({ chaptersLive: 3, chaptersTotal: q.length });
    const live = new Set(liveChapters.map((c) => c.id));
    expect(plan.byChapter).toEqual(q.map((c) => (live.has(c.id) ? { chapterId: c.id, planned: c.questions, drawn: c.questions } : { chapterId: c.id, planned: 0, drawn: 0 })));
    for (const id of plan.questionIds) expect(live.has(chapterOf('P03', topicOf(id)).id), id).toBe(true);
  });

  it('a chapter with only some topics live still gets its full count, from those topics', () => {
    const chapter = blueprintOf('P03').find((c) => c.topicIds.length > 1) as BlueprintChapter;
    const only = chapter.topicIds[0] as string;
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: [fakeTopic(only)], seed: 's' });
    expect(plan.questionIds).toHaveLength(chapter.questions);
    expect(plan.questionIds.every((id) => topicOf(id) === only)).toBe(true);
    expect(plan.coverage.chaptersLive).toBe(1);
  });
});

describe('planMock: half paper', () => {
  it('halves each chapter by largest remainder to 25 questions, at 72 s each', () => {
    const plan = planMock({ kind: 'half', courseId: 'P04', liveTopics: allTopics('P04'), seed: 'half' });
    const half = largestRemainder(blueprintOf('P04').map((c) => c.questions), 25);
    expect(plan.questionIds).toHaveLength(25);
    expect(plan.byChapter.map((c) => c.planned)).toEqual(half);
    expect(plan.byChapter.map((c) => c.drawn)).toEqual(half);
    expect(plan.durationMs).toBe(25 * MS);
    expect(plan.isFull).toBe(false);
    for (const [chapterId, ids] of idsByChapter(plan)) expect(ids.length).toBe(half[blueprintOf('P04').findIndex((c) => c.id === chapterId)]);
  });

  it('on a partial paper it is half the live total, rounded half up', () => {
    const liveChapters = [blueprintOf('P03')[0], blueprintOf('P03')[1], blueprintOf('P03')[7]] as BlueprintChapter[]; // 8 + 10 + 5 = 23, half is 11.5
    const plan = planMock({ kind: 'half', courseId: 'P03', liveTopics: chapterTopics(liveChapters), seed: 'half' });
    const total = Math.round(sum(liveChapters.map((c) => c.questions)) / 2);
    expect(plan.questionIds).toHaveLength(total);
    expect(plan.durationMs).toBe(total * MS);
    const liveIds = new Set(liveChapters.map((c) => c.id));
    const planned = plan.byChapter.filter((c) => liveIds.has(c.chapterId)).map((c) => c.planned);
    expect(planned).toEqual(largestRemainder(liveChapters.map((c) => c.questions), total));
    expect(plan.coverage).toEqual({ chaptersLive: 3, chaptersTotal: blueprintOf('P03').length });
  });
});

describe('planMock: sprint', () => {
  it('is 20 questions over the live chapters, at 72 s each', () => {
    const liveChapters = blueprintOf('P03').slice(0, 5);
    const plan = planMock({ kind: 'sprint', courseId: 'P03', liveTopics: chapterTopics(liveChapters), seed: 'sprint' });
    expect(plan.questionIds).toHaveLength(20);
    expect(plan.durationMs).toBe(20 * MS);
    expect(plan.isFull).toBe(false);
    expect(sum(plan.byChapter.map((c) => c.planned))).toBe(20);
    const liveIds = new Set(liveChapters.map((c) => c.id));
    for (const id of plan.questionIds) expect(liveIds.has(chapterOf('P03', topicOf(id)).id)).toBe(true);
  });

  it('draws chapters by their blueprint count', () => {
    const live = allTopics('P03');
    const big = blueprintOf('P03').find((c) => c.questions === 10) as BlueprintChapter;
    const small = blueprintOf('P03').find((c) => c.questions === 3) as BlueprintChapter;
    let bigDrawn = 0;
    let smallDrawn = 0;
    for (let n = 0; n < 60; n++) {
      const plan = planMock({ kind: 'sprint', courseId: 'P03', liveTopics: live, seed: `sprint-${n}` });
      bigDrawn += plan.byChapter.find((c) => c.chapterId === big.id)?.drawn ?? 0;
      smallDrawn += plan.byChapter.find((c) => c.chapterId === small.id)?.drawn ?? 0;
    }
    // Expected about 240 and 72 over 60 sprints.
    expect(bigDrawn).toBeGreaterThan(2 * smallDrawn);
    expect(smallDrawn).toBeGreaterThan(0);
  });
});

describe('planMock: topic test', () => {
  it('is 15 questions from the one topic, at 72 s each', () => {
    const live = allTopics('P04');
    const topicId = 'E07';
    const plan = planMock({ kind: 'topic', courseId: 'P04', topicId, liveTopics: live, seed: 'topic' });
    expect(plan.questionIds).toHaveLength(15);
    expect(plan.questionIds.every((id) => topicOf(id) === topicId)).toBe(true);
    expect(plan.durationMs).toBe(15 * MS);
    expect(plan.isFull).toBe(false);
    const chapter = chapterOf('P04', topicId);
    expect(plan.byChapter.find((c) => c.chapterId === chapter.id)).toEqual({ chapterId: chapter.id, planned: 15, drawn: 15 });
    expect(sum(plan.byChapter.map((c) => c.planned))).toBe(15);
  });

  it('is empty when the topic is not live, and asks for a topic of the paper', () => {
    const plan = planMock({ kind: 'topic', courseId: 'P04', topicId: 'E07', liveTopics: [fakeTopic('E08')], seed: 't' });
    expect(plan.questionIds).toEqual([]);
    expect(plan.durationMs).toBe(0);
    expect(() => planMock({ kind: 'topic', courseId: 'P04', liveTopics: [], seed: 't' })).toThrow();
    expect(() => planMock({ kind: 'topic', courseId: 'P04', topicId: 'Q05', liveTopics: [], seed: 't' })).toThrow();
  });
});

describe('planMock: no repeats and a fixed seed', () => {
  it('uses no template twice while its chapter has unused ones', () => {
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: allTopics('P03'), seed: 'distinct' });
    const templates = plan.questionIds.map(templateOf);
    expect(new Set(templates).size).toBe(templates.length);
  });

  it('gives the same plan for the same seed, whatever order the topics come in, and another for another seed', () => {
    const live = allTopics('P04');
    const a = planMock({ kind: 'full', courseId: 'P04', liveTopics: live, seed: 'same' });
    const b = planMock({ kind: 'full', courseId: 'P04', liveTopics: [...live].reverse(), seed: 'same' });
    const c = planMock({ kind: 'full', courseId: 'P04', liveTopics: live, seed: 'other' });
    expect(b).toEqual(a);
    expect(c.questionIds).not.toEqual(a.questionIds);
  });

  it('repeats a template only once every template of the chapter is used, going round them evenly', () => {
    // A chapter of 10 questions with one live topic of 2 templates: each is used 5 times, with distinct seeds.
    const chapter = blueprintOf('P03').find((c) => c.questions === 10) as BlueprintChapter;
    const topicId = chapter.topicIds[0] as string;
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: [fakeTopic(topicId, { easy: 1, complex: 1 })], seed: 'few' });
    expect(plan.questionIds).toHaveLength(10);
    expect(new Set(plan.questionIds).size).toBe(10);
    const uses = new Map<string, number>();
    for (const id of plan.questionIds) uses.set(templateOf(id), (uses.get(templateOf(id)) ?? 0) + 1);
    expect([...uses.values()]).toEqual([5, 5]);
  });
});

describe('planMock: difficulty mix', () => {
  const mixOf = (ids: readonly string[]) => {
    const n = { easy: 0, medium: 0, complex: 0 };
    for (const id of ids) n[difficultyOf(id)] += 1;
    return [n.easy, n.medium, n.complex];
  };
  const target = (planned: number) => largestRemainder([0.3, 0.5, 0.2], planned);

  it('is 30% easy, 50% medium and 20% complex within each chapter, by largest remainder', () => {
    expect(target(10)).toEqual([3, 5, 2]);
    for (const courseId of ['P03', 'P04'] as const) {
      const plan = planMock({ kind: 'full', courseId, liveTopics: allTopics(courseId), seed: 'mix' });
      for (const [chapterId, ids] of idsByChapter(plan)) expect(mixOf(ids), chapterId).toEqual(target(ids.length));
    }
  });

  it('falls back from complex to medium before easy', () => {
    const chapter = blueprintOf('P03').find((c) => c.questions === 10) as BlueprintChapter;
    const live = [fakeTopic(chapter.topicIds[0] as string, { easy: 10, medium: 10 })];
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: live, seed: 'short' });
    expect(mixOf(plan.questionIds)).toEqual([3, 7, 0]);
  });

  it('falls back from easy to medium before complex', () => {
    const chapter = blueprintOf('P03').find((c) => c.questions === 10) as BlueprintChapter;
    const live = [fakeTopic(chapter.topicIds[0] as string, { medium: 20, complex: 10 })];
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: live, seed: 'short' });
    expect(mixOf(plan.questionIds)).toEqual([0, 8, 2]);
  });

  it('never serves fewer than planned while the chapter has unused templates of any difficulty', () => {
    const chapter = blueprintOf('P03').find((c) => c.questions === 10) as BlueprintChapter;
    const live = [fakeTopic(chapter.topicIds[0] as string, { easy: 2, complex: 14 })];
    const plan = planMock({ kind: 'full', courseId: 'P03', liveTopics: live, seed: 'short' });
    expect(plan.questionIds).toHaveLength(10);
    expect(mixOf(plan.questionIds)).toEqual([2, 0, 8]);
    expect(new Set(plan.questionIds.map(templateOf)).size).toBe(10);
  });

  it('draws the topics of a chapter by exam weight', () => {
    // A module's topics share its weight evenly, so each of them is drawn about as often.
    const chapter = blueprintOf('P03').find((c) => c.topicIds.includes('Q05') && c.topicIds.includes('Q06')) as BlueprintChapter;
    const live = ['Q05', 'Q06'].map((id) => fakeTopic(id, { easy: 40, medium: 40, complex: 40 }));
    expect(chapter.questions).toBe(8);
    expect(examWeight('Q05')).toBe(examWeight('Q06'));
    const n = new Map<string, number>();
    for (let s = 0; s < 30; s++) {
      for (const id of planMock({ kind: 'full', courseId: 'P03', liveTopics: live, seed: `w-${s}` }).questionIds) n.set(topicOf(id), (n.get(topicOf(id)) ?? 0) + 1);
    }
    expect((n.get('Q05') ?? 0) + (n.get('Q06') ?? 0)).toBe(240);
    expect(n.get('Q05') ?? 0).toBeGreaterThan(90);
    expect(n.get('Q06') ?? 0).toBeGreaterThan(90);
  });
});

describe('planMock: empty paper', () => {
  it('a paper with no live topics plans nothing', () => {
    for (const kind of ['full', 'half', 'sprint'] as const) {
      const plan = planMock({ kind, courseId: 'P04', liveTopics: [], seed: 'empty' });
      expect(plan.questionIds).toEqual([]);
      expect(plan.durationMs).toBe(0);
      expect(plan.isFull).toBe(false);
      expect(plan.coverage).toEqual({ chaptersLive: 0, chaptersTotal: blueprintOf('P04').length });
      expect(plan.byChapter.every((c) => c.planned === 0 && c.drawn === 0)).toBe(true);
    }
  });
});

describe('planMock: the topics written today', () => {
  // Whatever Q and E topics the catalogue holds when the test runs (ruling R2: no fixed list).
  for (const courseId of ['P03', 'P04'] as CourseId[]) {
    it(`a full Paper ${courseId === 'P03' ? 3 : 4} over the live topics rebuilds, and fills every chapter that has an MCQ template`, async () => {
      const ids = Object.keys(catalogue).filter((id) => SYLLABUS.find((t) => t.id === id)?.courseId === courseId);
      const live = await Promise.all(ids.map((id) => loadTopic(id)));
      const paper = courseId as 'P03' | 'P04';
      const plan = planMock({ kind: 'full', courseId: paper, liveTopics: live, seed: 'today' });
      const hasMcq = (c: BlueprintChapter) => live.some((t) => c.topicIds.includes(t.pack.topic.id) && t.templates.some((x) => x.kind === 'mcq'));
      const expected = blueprintOf(paper).map((c) => (hasMcq(c) ? c.questions : 0));
      expect(plan.byChapter.map((c) => c.drawn)).toEqual(expected);
      expect(plan.questionIds).toHaveLength(sum(expected));
      expect(rebuild(plan.questionIds, live).every((q) => q.kind === 'mcq')).toBe(true);
    });
  }
});

describe('paperCoverage', () => {
  it('counts the chapters with a live topic and the questions of a full and a half paper', () => {
    expect(paperCoverage('P04', [])).toEqual({ chaptersLive: 0, chaptersTotal: blueprintOf('P04').length, fullCount: 0, halfCount: 0 });
    // Q05 and Q06 share module 1 (8 questions); Q03 is in module 2 (10); E03 is of the other paper.
    expect(paperCoverage('P03', ['Q05', 'Q06', 'Q03', 'E03'])).toEqual({ chaptersLive: 2, chaptersTotal: blueprintOf('P03').length, fullCount: 18, halfCount: 9 });
    const all = SYLLABUS.filter((t) => t.courseId === 'P03').map((t) => t.id);
    expect(paperCoverage('P03', all)).toMatchObject({ chaptersLive: blueprintOf('P03').length, fullCount: 50, halfCount: 25 });
    // Half of an odd total rounds half up, as planMock does.
    expect(paperCoverage('P03', ['Q19']).halfCount).toBe(2);
  });

  for (const courseId of ['P03', 'P04'] as const) {
    it(`agrees with planMock over the Paper ${courseId === 'P03' ? 3 : 4} topics written today`, async () => {
      const ids = Object.keys(catalogue).filter((id) => SYLLABUS.find((t) => t.id === id)?.courseId === courseId);
      const live = await Promise.all(ids.map((id) => loadTopic(id)));
      const full = planMock({ kind: 'full', courseId, liveTopics: live, seed: 'coverage' });
      const half = planMock({ kind: 'half', courseId, liveTopics: live, seed: 'coverage' });
      const coverage = paperCoverage(courseId, ids);
      expect(coverage.chaptersLive).toBe(full.coverage.chaptersLive);
      expect(coverage.fullCount).toBe(full.questionIds.length);
      expect(coverage.halfCount).toBe(half.questionIds.length);
    });
  }
});
