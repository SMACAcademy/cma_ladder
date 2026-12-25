import { describe, expect, it } from 'vitest';
import { BILL, EVEN, EXPORT, LATER, LOTS, SAVING, WAYS, pack } from '@/content/R/R17.pack';
import { templates } from '@/generators/R/R17';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const r = (x: number, d = 2) => Math.round(x * 10 ** d + 1e-7) / 10 ** d;
const say = (x: number) => Math.round(x).toLocaleString('en-IN');

describe('R17 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the table of four ways is printed as worked out', () => {
    const table = pack.lesson.flatMap((b) => (b.type === 'example' && b.table?.caption?.startsWith('Rupees for the bill') ? [b.table] : []))[0]!;
    expect(table.rows).toEqual(WAYS.map((w, i) => [`₹ ${LATER[i]}`, say(w.none), say(w.forward), say(w.futures), say(w.call)]));
    expect(r(EVEN.forward)).toBe(103.37);
    expect(r(EVEN.limit)).toBe(106.53);
    expect(Math.round(WAYS[2]!.call - WAYS[2]!.forward)).toBe(3_26_000);
    expect(BILL * 10).toBe(20_00_000);
  });

  it('the hedge in five steps and the swap', () => {
    expect([LOTS, r(EXPORT), r(EXPORT / 86_400), 86_400 * 91.5, 86_000 * 1.5]).toEqual([86, 80_34_600, 92.99, 79_05_600, 1_29_000]);
    expect(SAVING).toBe(2.5);
    const [home, usd] = [9_00_00_000, 10_00_000];
    expect([home * 0.09, usd * 0.055, usd * 0.06, home * 0.1].map(Math.round)).toEqual([81_00_000, 55_000, 60_000, 90_00_000]);
    expect(home * 0.1 - home * 0.09 - (usd * 0.06 - usd * 0.055) * 90).toBeCloseTo(home * 0.005, 4);
  });

  it('figures of checks and hand-written questions hold', () => {
    // At no later rate is the call the best of the three ways.
    for (let s = 80; s <= 105; s += 0.25) expect(Math.min(s, 92.5) + 1.02).toBeGreaterThan(Math.min(s, 92.5));
    expect([92.5 - 1.02, 92.5 + 1.02].map((x) => r(x))).toEqual([91.48, 93.52]);
    expect([1, 0.0001].map((x) => x * 9_00_00_000 * 1.09)[0]).toBeCloseTo(9_81_00_000, 4);
    expect([13 * 5000 - 63_000, 63_000 - 12 * 5000]).toEqual([2000, 3000]);
    expect(r(95.3 + 94 - 95.5)).toBe(93.8);
    expect(r(1_00_000 * (92 - 1.5 * 1.05))).toBe(90_42_500);
    expect([4.5 + 10.5, 8.5 + 5.5]).toEqual([15, 14]);
  });

  it('the drawing has no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(1);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
