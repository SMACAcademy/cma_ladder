import { describe, expect, it } from 'vitest';
import { FIGURES as F, irrOfFour, pack } from '@/content/F/F19.pack';
import { templates } from '@/generators/F/F19';
import { packSuite } from './C01.suite';

/** Value of ₹ 1 a year for n years at a rate, less an outlay. */
const left = (outlay: number, years: number, pct: number) => (1 - (1 + pct / 100) ** -years) / (pct / 100) - outlay;

describe('F19 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the oven hold', () => {
    expect(F.dep).toBe(100_000);
    expect(F.profits).toEqual([70_000, 98_000, 112_000, 98_000, 42_000]);
    expect(F.flows).toEqual([170_000, 198_000, 212_000, 198_000, 142_000]);
    expect(F.running[2]).toBe(580_000);
    expect(F.payback).toBeCloseTo(3 + 20 / 198, 8);
    expect(F.after).toBe(920_000 + 100_000 - 600_000);
    expect(F.mean).toBe(84_000);
    expect(F.after).toBe(5 * F.mean);
    expect(F.first).toBeCloseTo(14, 8);
    expect(F.base).toBe(350_000);
    expect(F.average).toBeCloseTo(24, 8);
  });

  it('the rates beside the payback reciprocal hold', () => {
    for (const years of [5, 8, 20]) expect(left(4, years, irrOfFour(years))).toBeCloseTo(0, 5);
    expect(irrOfFour(5)).toBeLessThan(8);
    expect(left(5, 25, 19.8)).toBeCloseTo(0, 1);
    expect(left(5, 6, 5.5)).toBeCloseTo(0, 1);
  });

  it('the figures of the written questions hold', () => {
    // Oven sold for 2,00,000: depreciation 80,000, average cash profit 2,20,000.
    expect((220_000 - 80_000) * 0.7).toBeCloseTo(98_000, 6);
    expect(98 / 400).toBeCloseTo(0.245, 6);
    expect(98 / 350).toBeCloseTo(0.28, 6);
    expect(98 / 600).toBeCloseTo(0.163, 3);
    expect(3 + (500 - 440) / 150).toBeCloseTo(3.4, 6);
    expect(250_000 * 5.216 - 1_000_000).toBeCloseTo(304_000, 6);
    expect(left(5.216, 10, 14)).toBeCloseTo(0, 3);
  });
});
