import { describe, expect, it } from 'vitest';
import { LOAN, pack } from '@/content/U/U21.pack';
import { templates } from '@/generators/U/U21';
import { theoryPack } from './U01.suite';

describe('U21 topic pack', () => {
  theoryPack(pack, templates);

  it('says which rules hold up to 31 March 2027, what comes next and what stays', () => {
    // The Reserve Bank's directions of 2026 change the provision, and keep the test of 90 days and the cash basis of interest.
    const md = pack.lesson.map((b) => ('md' in b ? b.md : '')).join('\n').split('\n');
    const line = (start: string) => md.find((l) => l.startsWith(start))!;
    expect(line('- **Up to 31 March 2027**')).toMatch(/15%.*25%, 40% or 100%/);
    expect(line('- **From 1 April 2027**')).toMatch(/three stages.*twelve months.*whole life.*floor/);
    expect(line('- **What stays:**')).toMatch(/90 days.*borrower.*arrears.*received/);
    const text = JSON.stringify(pack.lesson);
    expect(text).toContain('Which rules will your paper use?');
    expect(text).toContain('In June and in December 2027');
    expect(pack.cards.some((c) => JSON.stringify(c).includes('What changes on 1 April 2027?'))).toBe(true);
  });

  it('the worked example adds up', () => {
    expect(LOAN.held).toBe(0.15 * LOAN.balance);
    const need = LOAN.balance - LOAN.security + 0.25 * LOAN.security;
    expect(need).toBe(4_250_000);
    expect(need - LOAN.held).toBe(LOAN.missing);
    expect(LOAN.missing + LOAN.charged - LOAN.received).toBe(LOAN.effect);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['₹ 42,50,000', '₹ 30,50,000', '₹ 35,50,000', '₹ 12,50,000']) expect(text).toContain(s);
  });
});
