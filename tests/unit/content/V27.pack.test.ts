import { describe, expect, it } from 'vitest';
import { BELOW, NAV, PAID, RATIO, UNIT, UP, YIELD, pack } from '@/content/V/V27.pack';
import { TRUSTS } from '@/content/V/V27.rules';
import { templates } from '@/generators/V/V27';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V27 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the trust of the worked example', () => {
    expect([NAV, RATIO, UP, PAID, UNIT]).toEqual([280, 30, 540, 450, 18]);
    expect(YIELD).toBeCloseTo(7.142857, 5);
    expect(BELOW).toBeCloseTo(10, 9);
    expect(18 / 300).toBeCloseTo(0.06, 9);
  });

  it('sums of lesson, cards and hand-written questions', () => {
    expect(50_000 * 122.4 - 50_000 * 120).toBeCloseTo(120_000, 4);
    expect(50_000 * 122.4).toBeCloseTo(6_120_000, 4);
    expect(100 * (1 - (0.8 - 0.45) / 0.55)).toBeCloseTo(36.36, 2);
    expect(100 * (1 - (0.8 - 0.15) / 0.85)).toBeCloseTo(23.53, 2);
    expect((45 + 10) / (100 + 10)).toBeCloseTo(0.5, 9);
    expect((100 * 800) / 4800).toBeCloseTo(16.67, 2);
    const factor = (r: number) => (1 - (1 + r) ** -12) / r;
    expect(factor(0.06)).toBeCloseTo(8.3838, 4);
    expect(factor(0.07)).toBeCloseTo(7.9427, 4);
    expect(12 * factor(0.06)).toBeCloseTo(100.61, 2);
    expect(12 * factor(0.07)).toBeCloseTo(95.31, 2);
    expect(7000 / 8300).toBeCloseTo(0.843, 3);
    expect(0.1 * 8300 - 700).toBeCloseTo(130, 9);
  });

  it('keeps the figures of the regulations', () => {
    expect([TRUSTS.handOn, TRUSTS.completed, TRUSTS.reitDebt, TRUSTS.invitDebt, TRUSTS.ratingFrom]).toEqual([90, 80, 49, 70, 25]);
  });

  it('sets the REIT of older books beside the rules in India', () => {
    const text = pack.lesson.map((b) => ('md' in b ? b.md : '')).join('\n');
    const line = (point: string) => text.split('\n').find((l) => l.startsWith(`- **${point}:**`)) ?? '';
    expect(line('Kinds')).toMatch(/mortgage REITs.*may not lend on mortgages/);
    expect(line('Holders')).toMatch(/not 100.*at least 200/);
    expect(line('Source of income')).toMatch(/not 75%.*at least 51%/);
    expect(line('Payments')).toMatch(/90% of the distributable cash.*tax depends on the parts/);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
