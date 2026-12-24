import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K25';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id), theory: ['K25.d4'] });
const unit = (n: number) => units[n - 1]!;
const text = (s: { answer: { text: string }[] }) => s.answer.map((p) => p.text).join('\n');
const counts = (k: number, re: RegExp) => {
  const seen: Record<string, number> = {};
  let all = 0;
  sweep(unit(k), (s) => { all += 1; const key = [...text(s).matchAll(re)].map((m) => m[1]).join('/') || 'none'; seen[key] = (seen[key] ?? 0) + 1; });
  return { seen, all };
};

describe('K25 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('each set of books wins in some months, and sometimes none', () => {
    const { seen, all } = counts(1, /\*\*(Take books \d|Stay with)/g);
    expect(Object.keys(seen).sort()).toEqual(['Stay with', 'Take books 1', 'Take books 2', 'Take books 3']);
    for (const n of Object.values(seen)) expect(n / all).toBeGreaterThan(0.1);
  });

  it('the journal balances', () => {
    sweep(unit(1), (s) => {
      const rows = s.answer.flatMap((p) => p.tables ?? []).find((t) => t.caption?.startsWith('Journal'))!.rows;
      const total = (c: number) => rows.reduce((t, r) => t + (r[c] === '—' ? 0 : Number(r[c]!.replace(/,/g, ''))), 0);
      expect(total(1)).toBe(total(2));
    });
  });

  it('gaps are steady for both, for one or for none of the materials', () => {
    const { seen } = counts(2, /: a (steady|sudden) gap/g);
    expect(Object.keys(seen)).toHaveLength(4);
  });

  it('the storekeeper hears of growing gaps only where a gap is steady', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const t = text(s);
      const steady = (t.match(/: a steady gap/g) ?? []).length;
      seen.add(`${steady}`);
      expect(/grows with each unit until the bill is right/.test(t)).toBe(steady > 0);
      expect(/What was lost in July would stay in the books/.test(t)).toBe(steady === 0);
    });
    expect(seen.size).toBe(3);
  });

  it('the advice for the two works comes out differently', () => {
    const { seen, all } = counts(3, /works: (keep|change|make)/g);
    expect(Object.keys(seen).length).toBeGreaterThanOrEqual(5);
    for (const n of Object.values(seen)) expect(n / all).toBeLessThan(0.5);
    sweep(unit(3), (s) => expect(s.checkpoints.find((c) => c.id === 'total')!.value).toBeGreaterThan(0));
  });

  it('every story and every second part of the case turns up', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => { seen.add(s.prompt.text.split(' ').slice(0, 2).join(' ')); seen.add(s.answer[1]!.text.split('\n')[0]!); });
    expect(seen.size).toBe(6 + 3);
  });
});
