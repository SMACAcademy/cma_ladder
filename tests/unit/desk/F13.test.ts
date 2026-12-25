import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F13';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('F13 written questions over many seeds', () => {
  it('the balance sheets balance, and the statement agrees with the schedule line by line', () => sweep(unit(1), (s) => {
    const totals = s.prompt.tables![0]!.rows.filter((r) => r[0] === '**Total**');
    expect(totals[0]!.slice(1)).toEqual(totals[1]!.slice(1));
    const v = values(s) as Record<string, number>;
    const c = /^Schedule/;
    const effect = [/^Stock/, /^Debtors/, /^Bank/, /^Creditors/].reduce((n, l) => n + line(s, c, l, 3) - line(s, c, l, 4), 0);
    expect(effect).toBe(v.up);
    expect(line(s, c, /^Working capital/, 2) - line(s, c, /^Working capital/, 1)).toBe(v.up);
    const f = /^Fund Flow/;
    expect(line(s, f, /^Total of the sources/) - line(s, f, /^Total of the applications/)).toBe(v.up);
    expect([/^Plant bought/, /^Debentures/, /^Tax paid/, /^Dividend/].reduce((n, l) => n + line(s, f, l), 0)).toBe(line(s, f, /^Total of the applications/));
  }, 300));

  it('both bases agree with their own balances', () => {
    const signs = new Set<boolean>();
    sweep(unit(2), (s) => {
      for (const c of [1, 2]) {
        const w = /^Working capital on/;
        expect(line(s, w, /^31 March 2027/, c) - line(s, w, /^31 March 2026/, c)).toBe(line(s, /^Fund Flow/, /^Rise in working/, c));
        expect(line(s, /^Fund Flow/, /^Total of the sources/, c) - line(s, /^Fund Flow/, /^Total of the applications/, c)).toBe(line(s, w, /^Rise/, c));
      }
      const v = values(s) as Record<string, number>;
      signs.add(v.upA! > v.upB!);
    });
    expect(signs.size).toBe(2);
  });

  it('funds rise while the bank falls, and never below nil', () => sweep(unit(3), (s) => {
    const v = values(s) as Record<string, number>;
    expect(line(s, /^Working capital/, /^Bank/, 1) - line(s, /^Working capital/, /^Bank/, 2)).toBe(v.fall);
    expect(line(s, /^Working capital/, /^Bank/, 2)).toBeGreaterThan(0);
    expect(line(s, /^From funds/, /^Cash from/)).toBe(v.cash);
  }));

  it('the whole statement from two balance sheets is a question of 14 marks', () => expect(units.map((u) => u.marks)).toEqual([14, 7, 7]));
});
