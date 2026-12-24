import { describe, expect, it } from 'vitest';
import { BEST, BROKEN, CONTRACT, EXPECTED, NOTHING, PLANS, RUN, pack } from '@/content/T/T27.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T27';
import { packSuite } from './C01.suite';

describe('T27 topic pack', () => {
  packSuite(pack, templates, 15);

  it('tells predictive and total productive maintenance apart from the basic kinds', () => {
    for (const part of [pack.lesson, pack.cards, pack.glossary]) {
      const text = JSON.stringify(part);
      for (const s of ['Predictive maintenance', 'Total productive maintenance']) expect(text).toContain(s);
    }
    const q = pack.handwritten.find((x) => x.id === 'hw:T27:06') as McqQuestion;
    expect(q.options.find((o) => o.id === q.answer)!.text).toContain('Works B');
  });

  it('the contract of the lesson, worked by hand', () => {
    expect(EXPECTED).toBe(46 / 25);
    expect([EXPECTED * CONTRACT.each, CONTRACT.fee + CONTRACT.left * CONTRACT.each]).toEqual([9200, 6500]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['₹ 9,200', '₹ 6,500', '₹ 2,700 a month', '₹ 6,200', '₹ 1,400']) expect(text).toContain(s);
  });

  it('the looms of the lesson, worked by hand', () => {
    expect(RUN).toBeCloseTo(3.6, 12);
    expect(NOTHING).toBeCloseTo(100_000 / 3.6, 6);
    [10, 11, 22.1, 35.31].forEach((x, i) => expect(BROKEN[i]).toBeCloseTo(x, 9));
    [25_000, 36_000, 58_100, 93_410].forEach((x, i) => expect(PLANS[i]!.total).toBeCloseTo(x, 6));
    expect(BEST.every).toBe(2);
    expect(BEST.average).toBeCloseTo(18_000, 6);
    expect(JSON.stringify(pack.lesson)).toContain('₹ 9,778');
  });

  it('the figures of the hand-written questions and measures hold', () => {
    expect([(46 * 7000) / 40, Math.round((46 / 30) * 7000)]).toEqual([8050, 10733]);
    expect(30 / 35).toBeCloseTo(90 / 105, 12);
    expect([(30_000 + 60_000) / 3, (30_000 + 24_000) / 2]).toEqual([30_000, 27_000]);
    expect([150 / 160, 200 / (20 * 25 * 8), 19 / 3.8, 6 / 80]).toEqual([0.9375, 0.05, 5, 0.075]);
  });
});
