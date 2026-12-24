import { describe, expect, it } from 'vitest';
import { blueprintOf, WRITTEN_MOCKS, WRITTEN_PAPER } from '@/content/blueprint';
import { modulesOf } from '@/content/syllabus';
import type { Question } from '@/content/types';
import { DESK_PAPERS, deskUnits } from '@/desk';
import { deskSheet, wholeQuestion } from '@/desk/desk';
import { allTopicIds, catalogue, deskTopics } from '@/generated/catalogue';
import { mockResult, mockStates, paperMarks, rebuildMockQuestions } from '@/learning/mockState';
import { loadTopic } from '@/learning/load';
import { planWrittenMock } from '@/learning/writtenMock';
import { deriveStats } from '@/learning/stats';
import { openStore } from '@/storage';
import type { MockStartedPayload, StoredEvent } from '@/storage/types';
import { markWritten, startMock, submitMock } from '@/ui/store/mockActions';

const PAPER = 'P08';
const ids = allTopicIds.filter((id) => modulesOf(PAPER).some((m) => m.topics.some((t) => t.id === id)));
const liveTopics = await Promise.all(ids.map((id) => loadTopic(id)));
const units = await deskUnits(PAPER);
const plan = (seed: string) => planWrittenMock({ courseId: PAPER, liveTopics, units, seed });
const moduleOf = (unitId: string) => modulesOf(PAPER).findIndex((m) => m.topics.some((t) => t.id === unitId.split('.')[0]));

describe('setting a paper with written answers', () => {
  it('has 15 multiple-choice questions by syllabus weight and seven written questions of two parts, in three hours', () => {
    expect(WRITTEN_PAPER.mcqs * WRITTEN_PAPER.marksEach + WRITTEN_PAPER.answer * WRITTEN_PAPER.marks).toBe(100);
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
      const p = plan(seed);
      expect(p.questionIds).toHaveLength(15);
      expect(p.byChapter.map((c) => c.drawn)).toEqual(blueprintOf(PAPER).map((c) => c.questions));
      expect(p.durationMs).toBe(180 * 60_000);
      expect(p.isFull).toBe(true);
      expect(p.written).toHaveLength(7);
      const parts = p.written!.flatMap((q) => q.parts);
      expect(parts).toHaveLength(14);
      expect(new Set(parts.map((x) => x.unitId)).size).toBe(14);
      for (const part of parts) {
        const unit = units.find((u) => u.id === part.unitId)!;
        expect(unit.version).toBe(part.version);
        expect(deskSheet(unit, part.seed).prompt.text).not.toBe('');
      }
      // In the order of the syllabus, and every module with a fair share is asked.
      const places = parts.map((x) => moduleOf(x.unitId));
      expect(places).toEqual([...places].sort((x, y) => x - y));
      modulesOf(PAPER).forEach((m, i) => {
        const share = (14 * m.blockWeight) / m.sharedBy / 100;
        expect(Math.abs(places.filter((x) => x === i).length - share)).toBeLessThan(1);
      });
    }
    expect(plan('a')).toEqual(plan('a'));
    expect(plan('a').written).not.toEqual(plan('b').written);
  });

  it('takes the slots of a module short of written questions from the others, and refuses a paper it cannot fill', () => {
    const first = modulesOf(PAPER).findIndex((m) => m.topics.length > 2);
    const few = units.filter((u) => moduleOf(u.id) !== first || u.id.endsWith('.d1')).filter((u, i, all) => moduleOf(u.id) !== first || all.findIndex((x) => moduleOf(x.id) === first) === i);
    const p = planWrittenMock({ courseId: PAPER, liveTopics, units: few, seed: 'x' });
    expect(new Set(p.written!.flatMap((q) => q.parts.map((x) => x.unitId))).size).toBe(14);
    expect(() => planWrittenMock({ courseId: PAPER, liveTopics, units: units.slice(0, 13), seed: 'x' })).toThrow(/14 written/);
  });

  it('lets a unit of 14 marks fill a question alone, with every question still worth 14', () => {
    for (const every of [2, 5, 9]) {
      const mixed = units.map((u, i) => (i % every === 0 ? wholeQuestion(u) : u));
      let alone = 0;
      for (let n = 0; n < 200; n += 1) {
        const written = planWrittenMock({ courseId: PAPER, liveTopics, units: mixed, seed: `whole ${n}` }).written!;
        const marks = written.map((q) => q.parts.map((x) => mixed.find((u) => u.id === x.unitId)!.marks as number));
        expect(marks).toHaveLength(7);
        expect(marks.every((m) => m.reduce((a, b) => a + b, 0) === 14)).toBe(true);
        expect(new Set(written.flatMap((q) => q.parts.map((x) => x.unitId))).size).toBe(marks.flat().length);
        const places = written.map((q) => moduleOf(q.parts[0]!.unitId));
        expect(places).toEqual([...places].sort((x, y) => x - y));
        alone += marks.filter((m) => m.length === 1).length;
      }
      expect(alone).toBeGreaterThan(0);
    }
  });

  it('can be set for every paper with written questions whose modules are all ready', async () => {
    for (const paper of DESK_PAPERS) {
      const own = modulesOf(paper).flatMap((m) => m.topics.map((t) => t.id));
      const ready = modulesOf(paper).every((m) => m.topics.length > 0) && own.every((id) => catalogue[id] !== undefined && deskTopics[paper]?.includes(id));
      expect(WRITTEN_MOCKS.includes(paper), paper).toBe(ready);
      if (!ready) continue;
      const p = planWrittenMock({ courseId: paper, liveTopics: await Promise.all(own.map((id) => loadTopic(id))), units: await deskUnits(paper), seed: 'every' });
      expect([paper, p.questionIds.length, p.written!.length]).toEqual([paper, 15, 7]);
    }
  });
});

describe('the marks of a paper with written answers', () => {
  const p = plan('marks');
  const started: MockStartedPayload = {
    mockId: 'm1', kind: 'full', courseId: PAPER, seed: 'marks', questionIds: p.questionIds, startedAt: 1000, deadline: 1000 + p.durationMs, isFull: true, written: p.written!,
  };
  const event = <T extends StoredEvent['type']>(type: T, at: number, payload: StoredEvent<T>['payload']) => ({ learnerId: 'l', courseId: PAPER, type, at, payload }) as unknown as StoredEvent;
  const { questions } = rebuildMockQuestions(liveTopics, p.questionIds);
  const right = (q: Question) => (q.kind === 'mcq' ? q.answer : '');
  const answers = questions.slice(0, 6).map((q, i) => event('mock_answer', 2000 + i, { mockId: 'm1', questionId: q.id, option: right(q), marked: false, msSpent: 1 }));
  const marked = (question: number, earned: number, at = 9000) => event('mock_written', at, { mockId: 'm1', question, ticked: [[0], []], earned });
  const totals = (events: StoredEvent[]) => {
    const state = mockStates(events)[0]!;
    return paperMarks(state, mockResult(state, questions));
  };
  const handedIn = [event('mock_started', 1000, started), ...answers, event('mock_submitted', 8000, { mockId: 'm1', reason: 'submit', at: 8000 })];

  it('adds five written answers of 14 marks to the 30 of Section A', () => {
    expect(totals(handedIn)).toEqual({ earned: 12, outOf: 100, sectionA: 12, sectionB: 0, answersMarked: 0 });
    expect(totals([...handedIn, marked(0, 10), marked(3, 7.5)])).toEqual({ earned: 29.5, outOf: 100, sectionA: 12, sectionB: 17.5, answersMarked: 2 });
  });

  it('counts the latest marking of an answer, five answers at most, and none before the hand-in or outside the paper', () => {
    expect(totals([...handedIn, marked(0, 10), marked(0, 4, 9001)]).sectionB).toBe(4);
    const six = [0, 1, 2, 3, 4, 5].map((q) => marked(q, 10, 9000 + q));
    expect(totals([...handedIn, ...six])).toMatchObject({ sectionB: 50, answersMarked: 5 });
    expect(totals([...handedIn, ...six, marked(2, 14, 9100)]).sectionB).toBe(54);
    expect(totals([...handedIn, marked(7, 10), marked(-1, 10), marked(1, 15)]).sectionB).toBe(0);
    expect(totals([handedIn[0]!, marked(0, 10, 1500), ...handedIn.slice(1)]).sectionB).toBe(0);
  });

  it('leaves the marks of a multiple-choice paper as they were', () => {
    const plain: Partial<MockStartedPayload> = { ...started };
    delete plain.written;
    const state = mockStates([event('mock_started', 1000, plain as MockStartedPayload), ...handedIn.slice(1), marked(0, 10)])[0]!;
    expect(paperMarks(state, mockResult(state, questions))).toEqual({ earned: 12, outOf: 30, sectionA: 12, sectionB: 0, answersMarked: 0 });
  });
});

describe('saving the marks of a written answer', () => {
  it('stores the paper as set, keeps marks only after the hand-in, and gives xp once an answer', async () => {
    const store = await openStore({ forceMemory: true });
    const learner = await store.createLearner({ nickname: 'Asha', courseId: PAPER, groups: ['I'], dailyGoalXp: 200, avatar: 0 });
    const paper = plan('store');
    const mockId = await startMock(store, learner, paper);
    const state = async () => mockStates(await store.eventsFor(learner.id))[0]!;
    const mark = (question: number, earned: number) => markWritten(store, learner, { mockId, question, ticked: [[0], [1]], earned });
    const xp = async () => (await store.eventsFor(learner.id)).filter((e) => e.type === 'xp').length;
    expect((await state()).started.written).toEqual(paper.written);
    await mark(0, 5);
    expect((await state()).writtenMarks).toEqual({});
    expect((await store.eventsFor(learner.id)).some((e) => e.type === 'mock_written')).toBe(false);
    await submitMock(store, learner, mockId, 'submit');
    await mark(0, 5);
    await mark(0, 7);
    expect((await state()).writtenMarks).toEqual({ 0: { earned: 7, ticked: [[0], [1]] } });
    expect(await xp()).toBe(1);
    // The paper's marks reach the learner's activity, out of the whole paper.
    expect(deriveStats(await store.eventsFor(learner.id), learner.id).activity[0]).toMatchObject({ passed: false, mock: { earned: 7, outOf: 100 } });
  });
});
