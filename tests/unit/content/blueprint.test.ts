import { describe, expect, it } from 'vitest';
import { blueprintOf, isObjectivePaper, largestRemainder, OBJECTIVE_PAPER, OBJECTIVE_PAPERS } from '@/content/blueprint';
import { modulesOf, syllabusOf } from '@/content/syllabus';

describe('the objective papers', () => {
  it('are the four Foundation papers', () => {
    expect(OBJECTIVE_PAPERS).toEqual(['P01', 'P02', 'P03', 'P04']);
    expect(isObjectivePaper('P04')).toBe(true);
    expect(isObjectivePaper('P05')).toBe(false);
    expect(blueprintOf('P05')).toEqual([]);
  });

  it('set 50 questions of 2 marks each, so 100 marks, in an hour', () => {
    expect(OBJECTIVE_PAPER).toEqual({ questions: 50, marksEach: 2, minutes: 60 });
    for (const id of OBJECTIVE_PAPERS) expect(blueprintOf(id).reduce((n, c) => n + c.questions, 0), id).toBe(50);
  });

  it('give each module the questions its weight earns, within one question', () => {
    for (const id of OBJECTIVE_PAPERS) {
      blueprintOf(id).forEach((c, i) => {
        const m = modulesOf(id)[i];
        expect(c.id).toBe(m?.id);
        expect(Math.abs(c.questions - (m?.blockWeight ?? 0) / (m?.sharedBy ?? 1) / 2), c.id).toBeLessThan(1);
      });
    }
    expect(blueprintOf('P01').map((c) => c.questions)).toEqual([5, 15, 10, 10, 10]);
  });

  it('hold every planned topic of the paper once', () => {
    for (const id of OBJECTIVE_PAPERS) expect(blueprintOf(id).flatMap((c) => c.topicIds)).toEqual(syllabusOf(id).map((t) => t.id));
  });
});

describe('largestRemainder', () => {
  it('shares a total in whole numbers that add up to it, ties to the earlier', () => {
    expect(largestRemainder([1, 1, 1], 10)).toEqual([4, 3, 3]);
    expect(largestRemainder([70, 30], 50)).toEqual([35, 15]);
  });
});
