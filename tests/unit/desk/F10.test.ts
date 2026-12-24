import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F10';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('F10 written questions over many seeds', () => {
  it('one firm: both causes come up, and the balance sheet balances', () => {
    const asked = new Set<string>();
    sweep(unit(1), (s) => {
      const f = Object.fromEntries(s.prompt.tables![0]!.rows.map((r) => [r[0]!.slice(0, 13), Number(r[1]!.replace(/,/g, ''))]));
      expect(f['Share capital']! + f.Reserves! + f['10% Loan, rep']! + f['Current liabi']!).toBe(f['Fixed assets']! + f['Closing stock']! + f['Closing debto']! + f.Bank!);
      asked.add(s.checkpoints[5]!.label);
    });
    expect(asked.size).toBe(2);
  });

  it('six deals: deal 1 always splits the ratios, and the table adds up', () => {
    sweep(unit(2), (s) => {
      const [first, second, third] = s.answer[0]!.tables![0]!.rows;
      expect([first!.slice(1), second!.slice(1), third!.slice(1)]).toEqual([['Rises', 'Falls'], ['Falls', 'Falls'], ['No change', 'No change']]);
      expect(line(s, /^Balances after/, /^Balances after/, 1) - line(s, /^Balances after/, /^Balances after/, 3)).toBe(values(s).capital);
    });
  });

  it('two borrowers: one passes and one fails, for either reason', () => {
    const why = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const want = Number(/new loan of ₹ ([\d,]+)/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const [a, b] = [Math.min(v.debtA as number, v.coverA as number), Math.min(v.debtB as number, v.coverB as number)];
      expect([a >= want, b >= want].filter(Boolean)).toHaveLength(1);
      why.add(/its (debt|profit) would/.exec(s.answer[2]!.text)![1]!);
    });
    expect(why.size).toBe(2);
  });
});

describe('F10 written questions worked by hand', () => {
  it('one firm, seed 3: sales 54 lakh, cost 37.8 lakh, stock 7.11 and 8.01 lakh', () => {
    const v = values(deskSheet(unit(1), 3));
    // 15.12 ÷ 2 = 7.56; 37.8 ÷ 7.56 = 5; 8.64 ÷ 2 = 4.32; 4.32 × 360 ÷ 43.2 = 36; 6.48 ÷ 43.2 = 15%; 7.56 − 5.4 = 2.16
    expect(v).toEqual({ stock: 756_000, turns: 5, debtors: 432_000, days: 36, roce: 15, freed: 216_000 });
  });
  it('six deals, seed 3: 9.5 lakh of current assets against 7.4 lakh', () => {
    // 9.5 − 0.4 + 1 + 0.1 − 1.1 = 9.1; 3.8 − 0.4 + 1 − 1.1 = 3.3; 7.4 − 0.4 + 1 − 0.7 = 7.3
    expect(values(deskSheet(unit(2), 3))).toEqual({ current: 910_000, quick: 330_000, owed: 730_000, capital: 180_000, shares: 400_000 });
  });
});
