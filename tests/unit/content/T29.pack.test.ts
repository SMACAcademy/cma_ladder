import { describe, expect, it } from 'vitest';
import { LEVEL, NUMBER, STOCK, TAIL, TOTAL, UP_TO, pack } from '@/content/T/T29.pack';
import { templates } from '@/generators/T/T29';
import type { McqQuestion } from '@/content/types';
import { build, packSuite } from './C01.suite';

describe('T29 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the seals of the lesson, against a printed table for an average of 4', () => {
    expect(UP_TO).toEqual([0.018, 0.092, 0.238, 0.433, 0.629, 0.785, 0.889, 0.949, 0.979, 0.992]);
    expect([LEVEL, STOCK]).toEqual([0.9, 7]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['94.9%', '88.9%', 'rises by 15.6%', 'only 1.3%']) expect(text).toContain(s);
  });

  it('the gears of the lesson, worked by hand', () => {
    [0.55, 0.25, 0.1, 0.03].forEach((p, i) => expect(TAIL[i]).toBeCloseTo(p, 12));
    // Missing gears on average: 0.93, 0.38, 0.13, 0.03, 0, at 12 lakh each.
    expect(TOTAL).toEqual([1_116_000, 656_000, 556_000, 636_000, 800_000]);
    expect(NUMBER).toBe(2);
    expect(JSON.stringify(pack.lesson)).toContain('**5,56,000**');
  });

  it('every insurance spare that is weighed by chance and loss meets at most one failure', () => {
    const lesson = pack.lesson.map((b) => JSON.stringify(b)).filter((s) => s.includes('**Insurance spare.**'));
    const asked = pack.handwritten.map((q) => q.prompt.text).filter((s) => /in the life of/.test(s) && /with a chance of/.test(s));
    expect([lesson.length, asked.length]).toEqual([1, 1]);
    for (const s of [...lesson, ...asked]) expect(s).toMatch(/at most one/i);
    const scenes = new Set<string>();
    for (let s = 1; s <= 200; s++) scenes.add(build<McqQuestion>(templates, 'T29.advice-on-spares', s).prompt.text);
    const weighed = [...scenes].filter((s) => /\d%/.test(s) && /without a spare/i.test(s));
    expect(weighed).toHaveLength(2);
    for (const s of weighed) expect(s).toMatch(/at most one/i);
  });

  it('the figures of the hand-written questions hold', () => {
    expect([7600 / 8000, Math.round(760 / 8.6), Math.round(760 / 8.2)]).toEqual([0.95, 88, 93]);
    expect([0.05 * 10_000_000, 0.05 * 12_000_000, 0.02 * 25_000_000]).toEqual([500_000, 600_000, 500_000]);
    expect([15 * 5000, 40 * 5000, 5 * 5000]).toEqual([75_000, 200_000, 25_000]);
  });
});
