import { describe, expect, it } from 'vitest';
import { ALL, LIMIT, PARTS, TER, pack } from '@/content/V/V24.pack';
import { RULES, SLABS } from '@/content/V/V24.rules';
import { templates } from '@/generators/V/V24';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V24 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the scheme of the worked example', () => {
    expect(PARTS.map((p) => p.part)).toEqual([500, 250, 450]);
    expect(LIMIT).toBeCloseTo(500 * 0.021 + 250 * 0.019 + 450 * 0.016, 9);
    expect(ALL).toBe(25.44);
    expect(TER).toBe(2.12);
    expect((200_000 * TER) / 100).toBeCloseTo(4240, 6);
  });

  it('hand-written sums and cards', () => {
    expect((365_000 * 0.15 * 10) / 365).toBeCloseTo(1500, 6);
    expect((730_000 * 0.15 * 12) / 365).toBeCloseTo(3600, 6);
    expect((330 - 24 - 6) / 12).toBe(25);
    expect((6 + 9 + 4 + 21 + 15) / 5).toBe(11);
  });

  it('keeps the figures of the regulations', () => {
    expect(SLABS.equity.map((s) => s.rate)).toEqual([2.1, 1.9, 1.6, 1.5, 1.4]);
    expect(SLABS.other.map((s) => s.rate)).toEqual([1.85, 1.65, 1.4, 1.25, 1.15]);
    expect([RULES.netWorth, RULES.sponsorShare, RULES.borrow, RULES.lateInterest, RULES.exitLoad]).toEqual([50, 40, 20, 15, 3]);
  });

  it('names the present rule wherever an older book has another, and the exceptions from the limits', () => {
    const rows = pack.lesson.flatMap((b) => (b.type === 'table' ? b.table.rows : []));
    const row = (point: string) => rows.find((r) => r[0] === point)!.join(' | ');
    expect(row('Debt of one borrower')).toMatch(/15% of the NAV.*10%, 8% or 6%/);
    expect(row('Unrated debt')).toMatch(/25% in all.*5% in all/);
    expect(row('Payout of a distribution')).toMatch(/42 days.*7 working days/);
    const text = pack.lesson.map((b) => ('md' in b ? b.md : '')).join('\n');
    expect(text).toContain('do not hold for a credit risk fund');
    expect(text).toMatch(/quarter of a scheme, except in an ETF/);
    expect(text).toMatch(/₹ 150 crore and must then keep at least ₹ 100 crore/);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
