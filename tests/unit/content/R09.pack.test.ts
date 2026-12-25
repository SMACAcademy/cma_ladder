import { describe, expect, it } from 'vitest';
import { COST, DELIVERY, DOWN, FAIR, GAIN, HEDGED, NUMBER, TICK, UP, pack } from '@/content/R/R09.pack';
import { templates } from '@/generators/R/R09';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R09 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the loan with the agreement agrees with a hand working', () => {
    expect(1 + 0.072 * 0.75).toBeCloseTo(1.054, 12);
    expect(FAIR).toBeCloseTo((1.054 / 1.0165 - 1) * 200, 9);
    expect(Math.round(FAIR * 100)).toBe(738);
    expect(Math.round(UP)).toBe(Math.round(9_50_000 / 1.042));
    expect(Math.round(UP)).toBe(9_11_708);
    expect(Math.round(-DOWN)).toBe(Math.round(10_50_000 / 1.032));
    for (const c of COST) expect(c).toBeCloseTo((20e7 * 0.0825) / 2, 6);
  });

  it('the loan with futures and the two bonds agree with a hand working', () => {
    expect([TICK, NUMBER, GAIN, HEDGED].map(Math.round)).toEqual([250, 40, 9_00_000, 83_00_000]);
    expect(83_00_000 / 20e7 * 2).toBeCloseTo(0.083, 12);
    expect(DELIVERY[0]).toBeCloseTo(0.51792, 9);
    expect(DELIVERY[1]).toBeCloseTo(0.3672, 9);
    expect(98.4 * 1.042 + 1.5).toBeCloseTo(104.03, 2);
  });

  it('figures of hand-written questions and advice scenes hold', () => {
    expect((8 * 5.5 + 12 * 1.5) / 8).toBeCloseTo(7.75, 12);
    expect((1.08 / 1.04 - 1) * 200).toBeCloseTo(7.69, 2);
    expect(7.7 - (93 - 92.1)).toBeCloseTo(6.8, 9);
    expect([92.5 - 92, 108.3 - 108, 107.9 - 108].map((x) => Math.round(x * 100))).toEqual([50, 30, -10]);
    // Scenes: 6% and 7% give 7.39%; 7.0% and 6.6% give about 6.0%; two short loans beat 7.5%.
    expect((1.0525 / 1.015 - 1) * 200).toBeCloseTo(7.39, 2);
    expect((1.066 / 1.035 - 1) * 200).toBeCloseTo(5.99, 2);
    expect(1.0175 * 1.037).toBeCloseTo(1.0551, 4);
    expect((1.05625 / 1.0175 - 1) * 200).toBeCloseTo(7.62, 2);
    expect(20 / 1.04).toBeCloseTo(19.23, 2);
    expect(20 / 1.035).toBeCloseTo(19.32, 2);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });

  it('two futures months on one bond agree with a hand working', () => {
    const [near, far] = [97.65 - 97.2, 97.95 - 98.1];
    const lot = 2000 * 20;
    expect((near + far) * lot).toBeCloseTo(12_000, 4);
    expect(near * lot).toBeCloseTo(18_000, 4);
    expect((near - far) * lot).toBeCloseTo(24_000, 4);
    expect([97.95 - 97.2, 98.1 - 97.65].map((x) => Math.round(x * 100))).toEqual([75, 45]);
  });
});
