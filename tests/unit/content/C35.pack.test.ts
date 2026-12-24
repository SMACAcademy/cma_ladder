import { describe, expect, it } from 'vitest';
import { ANCILLARY, COVER_PRICE, LEAST, MACHINE, OUTSIDE, OVERTIME, PARTS, SHORT, SPRAYER_GAIN, WITH_ANCILLARY, pack, rate } from '@/content/C/C35.pack';
import { templates } from '@/generators/C/C35';
import { packSuite } from './C01.suite';

describe('C35 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the parts and the freed hours agree with a hand working', () => {
    // 4,000 + 1,600 + 1,500 = 7,100 hours, less 5,100.
    expect(SHORT).toBe(2000);
    expect(PARTS.map((_, i) => rate(i))).toEqual([12, 15, 20]);
    expect([LEAST, COVER_PRICE]).toEqual([24_000, 72]);
    // Every way to free 2,000 hours, in steps of 50 bodies and 50 shafts, costs at least as much.
    for (let b = 0; b <= 500; b += 50) for (let s = 0; s <= 800; s += 50) {
      const covers = 2000 - 4 * b - 2 * s;
      if (covers >= 0 && covers <= 1500) expect(48 * b + 30 * s + 20 * covers).toBeGreaterThanOrEqual(LEAST);
    }
    expect(SPRAYER_GAIN).toBe(27_200 - 19_200);
    expect([ANCILLARY, WITH_ANCILLARY]).toEqual([121, 8800 + 4800]);
  });

  it('the three ways to assemble more pumps', () => {
    expect([OVERTIME(900), OUTSIDE(900), MACHINE(900)]).toEqual([252_000, 247_500, 262_500]);
    expect([OVERTIME(600), OUTSIDE(600), MACHINE(600)]).toEqual([174_000, 165_000, 225_000]);
    expect([OVERTIME(1300), OUTSIDE(1300), MACHINE(1300)]).toEqual([356_000, 357_500, 312_500]);
    expect(OUTSIDE(1000)).toBe(MACHINE(1000));
    expect(3 * 150_000 + 2500 * 125 - 2500 * 275).toBe(75_000);
    expect((90_000 + 4500 - 1800) / 900).toBe(103);
    expect(72_000 + 35 * 6200).toBe(2000 * 50 + 4200 * 45);
  });

  it('overtime is never the cheapest way in the example, so no card says that each way wins somewhere', () => {
    for (let q = 50; q <= 3000; q += 50) expect(OVERTIME(q)).toBeGreaterThan(Math.min(OUTSIDE(q), MACHINE(q)));
    expect(pack.concepts.map((c) => c.oneLiner).join(' ')).not.toMatch(/each win/);
  });

  it('says that interest on the dies is left out', () => {
    expect(JSON.stringify(pack.lesson)).toContain('Interest on the money put into the dies is left out here');
  });

  it('the two lines cross at the dot', () => {
    const block = pack.lesson.find((b) => b.type === 'diagram');
    const svg = block?.type === 'diagram' ? block.svg : '';
    const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="currentColor" stroke-width="2.5"/g)].map((m) => m.slice(1).map(Number) as [number, number, number, number]);
    const [cx, cy] = /cx="([\d.]+)" cy="([\d.]+)"/.exec(svg)!.slice(1).map(Number) as [number, number];
    expect(lines).toHaveLength(2);
    for (const [x1, y1, x2, y2] of lines) expect(y1 + ((cx - x1) * (y2 - y1)) / (x2 - x1)).toBeCloseTo(cy, 6);
  });
});
