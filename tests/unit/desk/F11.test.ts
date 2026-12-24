import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F11';
import type { DeskSheet } from '@/desk/types';
import { line, sweep } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: ['F11.d1', 'F11.d2'] });
const unit = (n: number) => units[n - 1]!;
const bs = (s: DeskSheet, l: RegExp) => line(s, /^Balance Sheet/, l);

/** Both sides are added again from their lines, not read from the totals alone. */
function balances(s: DeskSheet): void {
  const t = s.answer.flatMap((p) => p.tables ?? []).find((x) => x.caption?.startsWith('Balance Sheet'))!;
  const sides = [0, 0];
  let side = 0;
  for (const [label, cell] of t.rows) {
    const v = Number((cell as string).replace(/[*,]/g, ''));
    if (label!.startsWith('**')) { expect(sides[side]).toBe(v); side += 1; } else sides[side]! += v;
    expect(v).toBeGreaterThan(0);
  }
  expect(side).toBe(2);
  expect(sides[0]).toBe(sides[1]);
}

describe('F11 balance sheets balance at every seed and give the ratios back', () => {
  it('without loans', () => sweep(unit(1), (s) => {
    balances(s);
    const given = Object.fromEntries(s.prompt.tables![0]!.rows.map((r) => [r[0], Number(r[1]!.replace(/[^\d.]/g, '').replace(/^\./, ''))]));
    const [owed, stock, debtors, bank] = [bs(s, /^Current/), bs(s, /^Stock/), bs(s, /^Debtors/), bs(s, /^Bank/)];
    expect(stock + debtors + bank - owed).toBe(given['Working capital']);
    expect(s.prompt.tables![0]!.rows[1]![1]).toBe(`${Math.round((100 * (stock + debtors + bank)) / owed) / 100}:1`);
    expect(s.prompt.tables![0]!.rows[2]![1]).toBe(`${Math.round((100 * (debtors + bank)) / owed) / 100}:1`);
    expect(bs(s, /^Share/) + bs(s, /^Reserves/)).toBe(bs(s, /^Fixed/) + stock + debtors + bank - owed);
  }, 300));

  it('with debentures: the return falls without them at every seed', () => sweep(unit(2), (s) => {
    balances(s);
    const [now, then] = [...s.answer[3]!.text.matchAll(/([\d.]+)%(?:\*\*\.|\.\n)/g)].map((m) => Number(m[1]));
    expect(now).toBeGreaterThan(then!);
    const p = (l: RegExp) => line(s, /^Statement of profit/, l);
    expect(p(/^Sales/) - p(/^Less: Cost/) - p(/^Less: Running/) - p(/^Less: Interest/) - p(/^Less: Tax/)).toBe(p(/^Profit after/));
    expect(bs(s, /^Reserves/)).toBeGreaterThanOrEqual(p(/^Profit after/));
  }, 300));

  it('with a trading account', () => sweep(unit(3), (s) => {
    balances(s);
    expect(bs(s, /^Share/) + bs(s, /^Reserves/)).toBeCloseTo(Number(s.prompt.tables![0]!.rows[9]![1]!.replace(':1', '')) * bs(s, /^Total of assets/), 6);
  }, 300));

  it('the two larger statements are questions of 14 marks', () => expect(units.map((u) => u.marks)).toEqual([7, 14, 14]));
});
