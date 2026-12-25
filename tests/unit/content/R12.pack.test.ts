import { describe, expect, it } from 'vitest';
import { COST, EQUITY, ISSUE, LIFE, pack } from '@/content/R/R12.pack';
import { templates } from '@/generators/R/R12';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R12 topic pack', () => {
  packSuite(pack, templates, 15);

  it('worked examples', () => {
    const v = 1 / (1 + COST / 100);
    expect(9.9 * 90).toBeCloseTo(0.6 * 92 * v + 10.6 * 94 * v * v, 6);
    expect(COST).toBeCloseTo(8.89, 2);
    expect(ISSUE.receipts * ISSUE.price * 0.96).toBeCloseTo(30, 9);
    expect(ISSUE.price).toBe(12.5);
    expect(EQUITY).toBeCloseTo(13, 9);
    expect(LIFE).toBeCloseTo(3.2, 9);
    const md = JSON.stringify(pack.lesson);
    for (const x of ['₹ 89.10 crore', '₹ 5.52 crore', '₹ 99.64 crore', '8.89%', '$ 12.50', '2.5 million', '$ 31.25 million']) expect(md).toContain(x);
  });

  it('figures of cards and hand-written questions', () => {
    expect(1.06 * 1.03).toBeCloseTo(1.0918, 9);
    expect((90 * 1.09) / 1.06).toBeCloseTo(92.55, 2);
    expect((12 / 112) * 100).toBeCloseTo(10.7, 1);
    const [home, abroad] = [460e7 / (500 * 0.98), 460e7 / (480 * 0.96)].map((x) => x / 1e5) as [number, number];
    expect([home, abroad].map((x) => Math.round(x * 10) / 10)).toEqual([93.9, 99.8]);
  });

  it('states the rules in force since February 2026 and none of the older ones', () => {
    const text = JSON.stringify(pack);
    for (const x of ['16 February 2026', '300%', '$ 1 billion', '$ 150 million', 'within 7 days']) expect(text).toContain(x);
    expect(text).not.toMatch(/750 million|LIBOR|450 basis/);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
