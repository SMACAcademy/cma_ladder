import { describe, expect, it } from 'vitest';
import { BRIDGE, DESK, GAP, LIKE, OWN, PARTNER, PARTS, THEIRS, pack } from '@/content/K/K26.pack';
import { templates } from '@/generators/K/K26';
import { packSuite } from './C01.suite';

describe('K26 topic pack', () => {
  packSuite(pack, templates, 16);

  it('the claims desk: averages, costs and the three parts of the gap', () => {
    // A hundred claims counted one by one.
    const minutes = (d: { small: number; large: number }, large: number) => Array.from({ length: 100 }, (_, i) => (i < large ? d.large : d.small)).reduce((a, b) => a + b, 0) / 100;
    expect([OWN, THEIRS, LIKE]).toEqual([minutes(DESK, 40), minutes(PARTNER, 20), minutes(PARTNER, 40)]);
    expect([OWN, THEIRS, LIKE]).toEqual([32, 19.2, 24.4]);
    expect(OWN * 8).toBe(256);
    expect(THEIRS * 6).toBeCloseTo(115.2, 9);
    expect(PARTS.mix).toBeCloseTo(31.2, 9);
    expect(PARTS.pay).toBeCloseTo(48.8, 9);
    expect(PARTS.way).toBeCloseTo(60.8, 9);
    expect(PARTS.mix + PARTS.pay + PARTS.way).toBeCloseTo(GAP, 9);
    expect(12_000 * PARTS.way).toBeCloseTo(729_600, 6);
  });

  it('the bars of the drawing step down without a jump', () => {
    expect(BRIDGE[1].to).toBe(BRIDGE[0].to);
    expect(BRIDGE[2].to).toBeCloseTo(BRIDGE[1].from, 9);
    expect(BRIDGE[3].to).toBeCloseTo(BRIDGE[2].from, 9);
    expect(BRIDGE[4].to).toBeCloseTo(BRIDGE[3].from, 9);
  });

  it('the checks and the hand-written questions are right', () => {
    expect(8 * (0.8 * 20 + 0.2 * 50)).toBe(208);
    expect((21 - 0.1 * 34) / 0.9).toBeCloseTo(19.56, 2);
    expect(0.5 * 30 + 0.5 * 18).toBe(24);
    expect(2 * 21 - 34).toBe(8);
    expect(240 - (80 - 80 / 3) * 0.75).toBeCloseTo(200, 9);
    expect([240 - 60, 240 - (80 / 3) * 0.75]).toEqual([180, 220]);
    expect((160_000 / 2 + 75_000) / 500_000).toBeCloseTo(0.31, 9);
  });
});
