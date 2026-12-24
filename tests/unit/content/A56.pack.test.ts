import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A56.pack';
import { templates } from '@/generators/A/A56';
import { packSuite } from './C01.suite';

describe('A56 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the worked example holds by hand', () => {
    expect(P.covered).toBe(575_000);
    expect([P.rate, P.trend]).toEqual([25, 20]);
    expect([P.standard, P.short, P.lost]).toEqual([960_000, 440_000, 110_000]);
    expect(P.tests).toEqual([50_000, 48_000, 46_000]);
    expect(P.grossClaim).toBe(110_000 + 46_000 - 6000);
    expect([P.annual, P.needed]).toEqual([2_400_000, 720_000]);
    expect(P.claim).toBeCloseTo((150_000 * 5) / 6, 6);
  });

  it('the questions of the lesson hold by hand', () => {
    expect(Math.min(50_000, 160_000 * 0.25, 46_000)).toBe(40_000);
    expect((400_000 - 50_000 * 0.8) / 2_000_000).toBeCloseTo(0.18);
    expect(32_000 - Math.min(32_000, 110_000 * 0.2, (32_000 * 300) / 400)).toBe(10_000);
    expect(400_000 / (72 / 90) / 0.2).toBeCloseTo(2_500_000);
  });
});
