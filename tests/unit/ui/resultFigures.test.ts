import { describe, expect, it } from 'vitest';
import type { MockQuestionResult, MockResult } from '@/learning/mockState';
import { chapterTimes, markText, paperSeconds, partMarks, weakestChapters } from '@/ui/mock/resultFigures';

type Row = Pick<MockQuestionResult, 'topicId' | 'chapterId'> & { ok: boolean | null; s?: number };

/** A result built the way `mockResult` builds one, from rows in paper order. */
function resultOf(rows: Row[]): MockResult {
  const perQuestion: MockQuestionResult[] = rows.map((r, i) => ({
    questionId: `q${i}`,
    correct: r.ok,
    option: r.ok === null ? null : 'a',
    msSpent: (r.s ?? 0) * 1000,
    marked: false,
    topicId: r.topicId,
    chapterId: r.chapterId,
  }));
  const tally = (rs: MockQuestionResult[]) => {
    const right = rs.filter((r) => r.correct === true).length;
    const wrong = rs.filter((r) => r.correct === false).length;
    return { right, wrong, skipped: rs.length - right - wrong, earned: right * 2 };
  };
  const keys = (k: 'chapterId' | 'topicId') => [...new Set(perQuestion.map((r) => r[k]))];
  return {
    ...tally(perQuestion),
    byChapter: keys('chapterId').map((chapterId) => ({ chapterId, ...tally(perQuestion.filter((r) => r.chapterId === chapterId)) })),
    byTopic: keys('topicId').map((topicId) => ({ topicId, ...tally(perQuestion.filter((r) => r.topicId === topicId)) })),
    perQuestion,
    unavailable: [],
  };
}

const R = (topicId: string, chapterId: string, ok: boolean | null, s?: number): Row => ({ topicId, chapterId, ok, ...(s === undefined ? {} : { s }) });

describe('result figures', () => {
  const result = resultOf([
    R('Q05', 'P03-M1', true, 30),
    R('Q06', 'P03-M1', false, 40),
    R('Q05', 'P03-M1', true, 50),
    R('Q19', 'P03-M4', false, 100),
    R('Q19', 'P03-M4', null, 90),
    R('Q20', 'P03-M5', true, 60),
    R('Q22', 'P03-M7', null, 80),
  ]);

  it('groups a paper by section, with a section with no questions shown empty, and a paper of one section not at all', () => {
    const parts = partMarks('P03', result);
    expect(parts?.map((p) => p.part)).toEqual(['A', 'B']);
    expect(parts?.[0]?.marks).toEqual({ right: 2, wrong: 1, skipped: 0, earned: 4, questions: 3, outOf: 6 });
    expect(parts?.[1]?.chapters.map((c) => c.chapterId)).toEqual(['P03-M4', 'P03-M5', 'P03-M7']);
    expect(partMarks('P03', resultOf([R('Q05', 'P03-M1', true)]))?.[1]).toEqual({ part: 'B', marks: null, chapters: [] });
    expect(partMarks('P08', result)).toBeNull();
  });

  it('picks the weakest chapters that lost marks, each with its weakest topic', () => {
    expect(weakestChapters(result)).toEqual([
      { chapterId: 'P03-M4', topicId: 'Q19' },
      { chapterId: 'P03-M7', topicId: 'Q22' },
      { chapterId: 'P03-M1', topicId: 'Q06' },
    ]);
    expect(weakestChapters(resultOf([R('Q05', 'P03-M1', true)]))).toEqual([]);
  });

  it('averages seconds over visited questions only, and says a chapter with none was not reached', () => {
    const times = chapterTimes(resultOf([R('Q05', 'P03-M1', true, 60), R('Q05', 'P03-M1', null, 0), R('Q19', 'P03-M4', null)]));
    expect(times).toEqual([
      { chapterId: 'P03-M1', questions: 2, seconds: 60, slow: false },
      { chapterId: 'P03-M4', questions: 1, seconds: null, slow: false },
    ]);
    expect(paperSeconds(resultOf([R('Q05', 'P03-M1', null)]).perQuestion)).toBeNull();
    expect(paperSeconds(resultOf([R('Q05', 'P03-M1', true, 30), R('Q19', 'P03-M4', null), R('Q20', 'P03-M5', true, 90)]).perQuestion)).toBe(60);
  });

  it('flags no chapter when every one is within the 72 s pace, however slow it is among them', () => {
    expect(chapterTimes(result).map((r) => r.slow)).toEqual([false, true, false, true]);
    const within = chapterTimes(resultOf([R('Q05', 'P03-M1', true, 72), R('Q19', 'P03-M4', true, 50), R('Q20', 'P03-M5', true, 10)]));
    expect(within.every((r) => !r.slow)).toBe(true);
  });

  it('flags the one chapter over the pace, even in a paper of one chapter', () => {
    expect(chapterTimes(resultOf([R('Q05', 'P03-M1', true, 90)]))[0]?.slow).toBe(true);
    expect(chapterTimes(resultOf([R('Q05', 'P03-M1', true, 73), R('Q19', 'P03-M4', true, 60), R('Q20', 'P03-M5', true, 30)])).map((r) => r.slow)).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('flags only the two slowest of three chapters over the pace, ties to the earlier', () => {
    const three = chapterTimes(resultOf([R('Q05', 'P03-M1', true, 80), R('Q19', 'P03-M4', true, 100), R('Q20', 'P03-M5', true, 90), R('Q22', 'P03-M7', true, 30)]));
    expect(three.map((r) => [r.chapterId, r.slow])).toEqual([
      ['P03-M1', false],
      ['P03-M4', true],
      ['P03-M5', true],
      ['P03-M7', false],
    ]);
    const tied = chapterTimes(resultOf([R('Q05', 'P03-M1', true, 90), R('Q19', 'P03-M4', true, 90), R('Q20', 'P03-M5', true, 90)]));
    expect(tied.map((r) => r.slow)).toEqual([true, true, false]);
  });

  it('writes marks with a true minus sign, to two places', () => {
    expect(markText(11)).toBe('11');
    expect(markText(-1.5)).toBe('−1.5');
    expect(markText(18.4000001)).toBe('18.4');
  });
});
