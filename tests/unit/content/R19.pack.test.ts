import { describe, expect, it } from 'vitest';
import { pack, resultsOf } from '@/content/R/R19.pack';
import { templates } from '@/generators/R/R19';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R19 topic pack', () => {
  packSuite(pack, templates, 18);

  it('the worked examples agree with a hand working', () => {
    const [s, b] = [resultsOf(true), resultsOf(false)];
    expect([s.before, s.on, s.after].map(Math.round)).toEqual([100000, -240000, -226000]);
    expect([b.before, b.on, b.after].map(Math.round)).toEqual([-130000, 220000, -6000]);
    expect([s.roll.all, b.roll.all]).toEqual([expect.closeTo(93.5, 9), expect.closeTo(93.8, 9)]);
    expect(200000 * s.early.net).toBeCloseTo(18600000 - 130000 - 3600, 4);
    expect(200000 * b.early.net).toBeCloseTo(18600000 - 80000 - 3300, 4);
    expect(200000 * (91.8 + 93 - 92.45)).toBeCloseTo(18470000, 4);
  });

  it('figures of checks and hand-written questions hold', () => {
    expect(91.4 + 93 - 91.2).toBeCloseTo(93.2, 9);
    expect(100000 * (95 - 91.5)).toBe(350000);
    expect(50000 * (94 - (95.5 + 94 - 95.7))).toBeCloseTo(10000, 4);
    // 17 December 2026 is a Thursday.
    expect(new Date(Date.UTC(2026, 11, 17)).getUTCDay()).toBe(4);
  });

  it('the orders of the Reserve Bank are told with their date: no new booking, rollover allowed, two kinds of gain', () => {
    const lesson = pack.lesson.flatMap((x) => (x.type === 'text' ? [x.md] : [])).join('\n');
    expect(lesson).toMatch(/10 October 2026\*\* a contract with the rupee that has been \*\*cancelled\*\* may not be booked again/);
    expect(lesson).toMatch(/\*\*rollover on the due date\*\* is still allowed/);
    expect(lesson).toMatch(/\*\*agreed\*\*, a gain is paid out when .* only \*\*expected\*\*, the bank holds the gain/);
    const cards = pack.cards.map((c) => JSON.stringify(c)).join('\n');
    for (const w of ['may not be booked again, at any bank', 'Deal that is only expected: when its money moves', 'Extension some weeks before the due date']) expect(cards).toContain(w);
    // Closed for the old day at the ask for two months, made anew at the bid for three months; the case is dated before the order.
    const q = pack.handwritten.find((x) => x.id === 'hw:R19:06')!;
    expect(1_00_000 * (92 - 92.8)).toBeCloseTo(-80_000, 6);
    expect(JSON.stringify(q)).toMatch(/before the order of the Reserve Bank of 10 October 2026/);
  });

  it('the drawing has no clashes', () => {
    const drawings = pack.lesson.flatMap((x) => (x.type === 'diagram' ? [x.svg] : []));
    expect(drawings.length).toBe(1);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
